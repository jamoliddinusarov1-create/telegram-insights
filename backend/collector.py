"""Telegram akkauntidan ma'lumot yig'uvchi modul. Faqat o'z akkaunt uchun."""
import re
from collections import Counter
from datetime import timedelta, datetime
from telethon import functions, types
from telethon.tl.types import Chat, Channel

UTC_OFFSET_HOURS = 5
SCAN_TOP_CHATS = 25
SCAN_LIMIT_PER_CHAT = 250

_ANCHORS = [
    (1_000_000, datetime(2013, 8, 1)), (10_000_000, datetime(2014, 6, 1)),
    (100_000_000, datetime(2016, 1, 1)), (200_000_000, datetime(2017, 1, 1)),
    (400_000_000, datetime(2018, 6, 1)), (700_000_000, datetime(2019, 9, 1)),
    (1_000_000_000, datetime(2020, 9, 1)), (1_300_000_000, datetime(2021, 6, 1)),
    (1_700_000_000, datetime(2021, 12, 1)), (5_000_000_000, datetime(2022, 12, 1)),
    (6_000_000_000, datetime(2023, 9, 1)), (7_000_000_000, datetime(2024, 6, 1)),
]
STOPWORDS = set("""and the you that this have for not with but are was your what
va bu ham deb edi uchun yoki bilan emas meni mani sizga menga yani kerak
это как что для или так все его она они мне тебя если бы например""".split())


def estimate_registration(uid):
    if uid <= _ANCHORS[0][0]:
        return f"~{_ANCHORS[0][1]:%Y}"
    if uid >= _ANCHORS[-1][0]:
        return f"~{_ANCHORS[-1][1]:%Y-%m}+"
    for (a_id, a_dt), (b_id, b_dt) in zip(_ANCHORS, _ANCHORS[1:]):
        if a_id <= uid <= b_id:
            frac = (uid - a_id) / (b_id - a_id)
            est = a_dt + timedelta(days=(b_dt - a_dt).days * frac)
            return f"~{est:%Y-%m}"
    return "?"


def name_of(u):
    if u is None:
        return "(?)"
    full = " ".join(p for p in [u.first_name or "", u.last_name or ""] if p).strip()
    return full or (f"@{u.username}" if u.username else "(no name)")


def is_emoji(ch):
    o = ord(ch)
    return (0x1F300 <= o <= 0x1FAFF) or (0x2600 <= o <= 0x27BF)


def describe_privacy(rules):
    if any(isinstance(r, types.PrivacyValueAllowAll) for r in rules):
        return "all"
    if any(isinstance(r, types.PrivacyValueDisallowAll) for r in rules):
        return "nobody"
    if any(isinstance(r, types.PrivacyValueAllowContacts) for r in rules):
        return "contacts"
    return "mixed"


async def _req(client, module, name, **kw):
    cls = getattr(module, name, None)
    if cls is None:
        return None
    try:
        return await client(cls(**kw))
    except Exception as e:
        print(f"  [skip] {name}: {e}")
        return None


async def collect(client, progress=None, scan_top=SCAN_TOP_CHATS,
                  scan_limit=SCAN_LIMIT_PER_CHAT, utc_offset=UTC_OFFSET_HOURS):
    def log(step):
        if progress:
            progress(step)

    report = {"generated_at": datetime.now().strftime("%Y-%m-%d %H:%M")}

    # profile
    me = await client.get_me()
    full = await _req(client, functions.users, "GetFullUserRequest", id="me")
    try:
        photos = await client.get_profile_photos("me")
        photos_total = getattr(photos, "total", 0)
    except Exception:
        photos_total = 0
    report["profile"] = {
        "id": me.id, "first_name": me.first_name or "", "last_name": me.last_name or "",
        "username": me.username or "", "phone": f"+{me.phone}" if me.phone else "",
        "premium": bool(getattr(me, "premium", False)), "verified": bool(me.verified),
        "bio": (full.full_user.about if full else "") or "",
        "photos": photos_total, "registration_estimate": estimate_registration(me.id),
    }
    log("profile")

    # security
    pwd = await _req(client, functions.account, "GetPasswordRequest")
    ttl = await _req(client, functions.account, "GetAccountTTLRequest")
    cs = await _req(client, functions.account, "GetContentSettingsRequest")
    gp = await _req(client, functions.account, "GetGlobalPrivacySettingsRequest")
    gp_fields = ["hide_read_marks", "archive_and_mute_new_noncontact_peers",
                 "new_noncontact_peers_require_premium"]
    report["security"] = {
        "two_fa": bool(getattr(pwd, "has_password", False)) if pwd else None,
        "has_recovery": bool(getattr(pwd, "has_recovery", False)) if pwd else None,
        "hint": getattr(pwd, "hint", "") if pwd else "",
        "account_ttl_days": getattr(ttl, "days", None) if ttl else None,
        "sensitive_content": bool(getattr(cs, "sensitive_enabled", False)) if cs else None,
        "global_privacy": {a: bool(getattr(gp, a, False)) for a in gp_fields if hasattr(gp, a)} if gp else {},
    }
    log("security")

    # sessions
    auths = await _req(client, functions.account, "GetAuthorizationsRequest")
    report["sessions"] = [{
        "device": a.device_model, "platform": a.platform, "system": a.system_version,
        "app": a.app_name, "app_version": a.app_version, "ip": a.ip, "country": a.country,
        "date_created": str(a.date_created), "date_active": str(a.date_active), "current": a.current,
    } for a in (auths.authorizations if auths else [])]
    webs = await _req(client, functions.account, "GetWebAuthorizationsRequest")
    report["web_sessions"] = [{
        "domain": w.domain, "browser": w.browser, "platform": w.platform,
        "ip": w.ip, "region": w.region, "date_active": str(w.date_active),
    } for w in (webs.authorizations if webs else [])]
    log("sessions")

    # privacy
    key_names = {
        "phone": "InputPrivacyKeyPhoneNumber", "last_seen": "InputPrivacyKeyStatusTimestamp",
        "photo": "InputPrivacyKeyProfilePhoto", "calls": "InputPrivacyKeyPhoneCall",
        "forwards": "InputPrivacyKeyForwards", "groups": "InputPrivacyKeyChatInvite",
    }
    privacy = {}
    for label, kname in key_names.items():
        kcls = getattr(types, kname, None)
        if kcls is None:
            continue
        res = await _req(client, functions.account, "GetPrivacyRequest", key=kcls())
        privacy[label] = describe_privacy(res.rules) if res else "?"
    report["privacy"] = privacy
    log("privacy")

    # contacts
    contacts = await _req(client, functions.contacts, "GetContactsRequest", hash=0)
    clist, deleted, mutual = [], 0, 0
    if contacts:
        for u in contacts.users:
            if getattr(u, "deleted", False):
                deleted += 1
                continue
            if getattr(u, "mutual_contact", False):
                mutual += 1
            clist.append({
                "name": name_of(u), "username": f"@{u.username}" if u.username else "",
                "phone": f"+{u.phone}" if u.phone else "", "id": u.id,
                "mutual": bool(getattr(u, "mutual_contact", False)),
            })
    report["contacts"] = {
        "count": len(contacts.users) if contacts else 0, "deleted": deleted, "mutual": mutual,
        "list": sorted(clist, key=lambda x: x["name"].lower()),
    }
    log("contacts")

    # top peers
    report["top_peers"] = {"people": [], "bots": [], "groups": [], "channels": [], "disabled": False}
    tp = await _req(client, functions.contacts, "GetTopPeersRequest",
                    correspondents=True, bots_pm=True, groups=True, channels=True,
                    offset=0, limit=20, hash=0)
    if isinstance(tp, getattr(types.contacts, "TopPeers", ())):
        umap = {u.id: u for u in tp.users}
        cmap = {c.id: c for c in tp.chats}

        def pname(peer):
            if isinstance(peer, types.PeerUser):
                return name_of(umap.get(peer.user_id))
            if isinstance(peer, types.PeerChat):
                c = cmap.get(peer.chat_id)
                return c.title if c else str(peer.chat_id)
            if isinstance(peer, types.PeerChannel):
                c = cmap.get(peer.channel_id)
                return c.title if c else str(peer.channel_id)
            return "?"
        bucket = {
            types.TopPeerCategoryCorrespondents: "people",
            types.TopPeerCategoryBotsPM: "bots",
            types.TopPeerCategoryGroups: "groups",
            types.TopPeerCategoryChannels: "channels",
        }
        for cat in tp.categories:
            key = bucket.get(type(cat.category))
            if key:
                for tpe in cat.peers:
                    report["top_peers"][key].append({"name": pname(tpe.peer), "rating": round(tpe.rating, 2)})
    log("top_peers")

    # chats
    dialogs = [d async for d in client.iter_dialogs()]
    users = bots = groups = channels = drafts = 0
    groups_list, channels_list = [], []
    for d in dialogs:
        ent = d.entity
        if getattr(d, "draft", None) and getattr(d.draft, "text", ""):
            drafts += 1
        if isinstance(ent, Channel):
            item = {"title": ent.title, "link": f"t.me/{ent.username}" if ent.username else "", "id": ent.id}
            if ent.broadcast:
                channels += 1
                channels_list.append(item)
            else:
                groups += 1
                groups_list.append(item)
        elif isinstance(ent, Chat):
            groups += 1
            groups_list.append({"title": ent.title, "link": "", "id": ent.id})
        elif d.is_user:
            bots += 1 if getattr(ent, "bot", False) else 0
            users += 0 if getattr(ent, "bot", False) else 1
    folders = []
    ff = await _req(client, functions.messages, "GetDialogFiltersRequest")
    if ff:
        for f in getattr(ff, "filters", ff) or []:
            title = getattr(f, "title", None)
            if title:
                folders.append(str(title.text if hasattr(title, "text") else title))
    report["chats"] = {
        "total": len(dialogs), "users": users, "bots": bots, "groups": groups,
        "channels": channels, "drafts": drafts, "folders": folders,
        "groups_list": groups_list, "channels_list": channels_list,
    }
    log("chats")

    # collections
    st = await _req(client, functions.messages, "GetAllStickersRequest", hash=0)
    gifs = await _req(client, functions.messages, "GetSavedGifsRequest", hash=0)
    fav = await _req(client, functions.messages, "GetFavedStickersRequest", hash=0)
    report["collections"] = {
        "sticker_sets": len(getattr(st, "sets", [])) if st else 0,
        "saved_gifs": len(getattr(gifs, "gifs", [])) if gifs else 0,
        "faved_stickers": len(getattr(fav, "stickers", [])) if fav else 0,
    }

    # extras
    extras = {"stars": None, "stories": None}
    ss = await _req(client, functions.payments, "GetStarsStatusRequest", peer=types.InputPeerSelf())
    if ss is not None:
        bal = getattr(ss, "balance", None)
        extras["stars"] = getattr(bal, "amount", bal) if bal is not None else 0
    sa = await _req(client, functions.stories, "GetStoriesArchiveRequest", peer="me", offset_id=0, limit=100)
    if sa is not None:
        extras["stories"] = len(getattr(sa, "stories", []))
    report["extras"] = extras
    log("extras")

    # analytics
    analytics = {"total_sent": 0, "by_hour": [0] * 24, "by_weekday": [0] * 7,
                 "top_chats": [], "top_words": [], "top_emojis": [], "utc_offset": utc_offset}
    words, emojis, per_chat = Counter(), Counter(), Counter()
    off = timedelta(hours=utc_offset)
    for d in dialogs[:scan_top]:
        try:
            async for m in client.iter_messages(d.entity, from_user="me", limit=scan_limit):
                if not m.date:
                    continue
                local = m.date + off
                analytics["by_hour"][local.hour] += 1
                analytics["by_weekday"][local.weekday()] += 1
                analytics["total_sent"] += 1
                per_chat[d.name or str(d.id)] += 1
                if m.message:
                    for w in re.findall(r"[^\W\d_]+", m.message.lower()):
                        if len(w) > 3 and w not in STOPWORDS:
                            words[w] += 1
                    for ch in m.message:
                        if is_emoji(ch):
                            emojis[ch] += 1
        except Exception:
            pass
    analytics["top_chats"] = per_chat.most_common(15)
    analytics["top_words"] = words.most_common(20)
    analytics["top_emojis"] = emojis.most_common(15)
    report["analytics"] = analytics
    log("analytics")

    return report
