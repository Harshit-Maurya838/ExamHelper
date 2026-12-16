"use client";

import qrcode from "qrcode-generator";
import { useEffect, useState } from "react";
import { encodeSet } from "../../lib/share.mjs";
import s from "../notes.module.css";
import p from "./practice.module.css";

const QR_MAX = 2900; // bytes a QR code can hold at low error correction (version 40-L holds 2953)

// The whole set is packed into the link, so a classmate opens it with no server involved.
export function SharePanel({ set, onClose }) {
  const [link, setLink] = useState(null);
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    encodeSet(set)
      .then((code) => {
        const url = `${window.location.origin}/practice#share=${code}`;
        setLink(url);
        if (url.length <= QR_MAX) {
          const c = qrcode(0, "L");
          c.addData(url);
          c.make();
          setQr(c.createDataURL(4, 8));
        }
      })
      .catch(() => setError("This browser can't make share links. Try a recent Chrome, Edge, Firefox or Safari."));
  }, [set]);

  if (error) return <p className={s.penNote}>{error}</p>;
  if (!link) return <p className={p.hint}>Making the link…</p>;
  return (
    <div className={p.share}>
      <p className={p.hint}>Anyone with this link can open and add “{set.title}”. The questions are inside the link itself, so nothing is uploaded.</p>
      <input className={p.shareLink} readOnly value={link} aria-label="Share link" onFocus={(e) => e.target.select()} />
      <div className={p.actions}>
        <button
          className={s.cta}
          onClick={() => navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }, () => setError("Couldn't copy. Select the link and copy it by hand."))}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
        {typeof navigator !== "undefined" && navigator.share && (
          <button className={p.btn} onClick={() => navigator.share({ title: set.title, text: `Practise “${set.title}” on ExamHelper`, url: link }).catch(() => {})}>
            Share…
          </button>
        )}
        <button className={p.quiet} onClick={onClose}>Close</button>
      </div>
      {qr ? (
        <figure className={p.qr}>
          <img src={qr} alt={`QR code that opens “${set.title}” on ExamHelper`} width={220} height={220} />
          <figcaption>Scan with a phone camera to open this set.</figcaption>
        </figure>
      ) : (
        <p className={p.hint}>This set is too big for a QR code ({link.length.toLocaleString()} characters). Send the link instead.</p>
      )}
    </div>
  );
}

// Shown on the Add tab when someone opens a share link.
export function SharedImport({ pending, onAdd, onDismiss }) {
  if (pending.error) {
    return (
      <div className={p.sharedBox} role="alert">
        <p className={s.penNote}>This share link is broken or incomplete. Ask for the link again: it may have been cut off when it was sent.</p>
        <button className={p.quiet} onClick={onDismiss}>Dismiss</button>
      </div>
    );
  }
  const { set } = pending;
  return (
    <div className={p.sharedBox} role="status">
      <h3 className={p.tocHead}>Someone shared a set with you</h3>
      <p>
        <strong>{set.title}</strong>: {set.questions.length} questions. Add it to your sets to practise it. It stays only in this browser.
      </p>
      <div className={p.actions}>
        <button className={s.cta} onClick={onAdd}>Add to my sets</button>
        <button className={p.quiet} onClick={onDismiss}>Not now</button>
      </div>
    </div>
  );
}
