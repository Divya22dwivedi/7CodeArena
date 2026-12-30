import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  Award,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import { verifyPublicCertificate } from "../../utils/certifyApi";

export default function CertifyVerificationEngine() {
  const { certificateId } = useParams();
  const navigate = useNavigate();

  const [lookupInput, setLookupInput] = useState(certificateId || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(Boolean(certificateId));

  useEffect(() => {
    if (!certificateId) return undefined;
    let active = true;
    verifyPublicCertificate(certificateId)
      .then((res) => {
        if (active) setResult(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [certificateId]);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) return;
    setLoading(true);
    navigate(`/certify/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb="Public Verification" />

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-blue-700 uppercase">
            <ShieldCheck className="h-4 w-4" />
            QR & Credential Verification
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Verify a 7CodeArena Certificate
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Public lookup returns allowlisted credential fields and real-time
            valid / revoked status.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter opaque certificate ID (e.g. 7CA-CERT-9F4A2C8B1E)"
                className="w-full rounded-xl border border-slate-300 py-2.5 pr-4 pl-10 font-mono text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              Verify ID
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Quick lookup:</span>
            <button
              type="button"
              onClick={() => {
                setLookupInput("7CA-CERT-9F4A2C8B1E");
                navigate("/certify/verify/7CA-CERT-9F4A2C8B1E");
              }}
              className="cursor-pointer rounded bg-emerald-50 px-2.5 py-1 font-mono font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              7CA-CERT-9F4A2C8B1E (Valid)
            </button>
            <button
              type="button"
              onClick={() => {
                setLookupInput("7CA-CERT-REV0K3D99");
                navigate("/certify/verify/7CA-CERT-REV0K3D99");
              }}
              className="cursor-pointer rounded bg-rose-50 px-2.5 py-1 font-mono font-semibold text-rose-700 hover:bg-rose-100"
            >
              7CA-CERT-REV0K3D99 (Revoked)
            </button>
          </div>
        </div>

        {/* VERIFICATION RESULT */}
        {loading && (
          <div className="mt-6 h-44 animate-pulse rounded-2xl bg-white p-6" />
        )}

        {!loading && result && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            {!result.found ? (
              <div className="flex items-start gap-4">
                <XCircle className="h-8 w-8 shrink-0 text-rose-600" />
                <div>
                  <h2 className="text-lg font-extrabold text-rose-800">
                    Certificate Not Found
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    No issued or revoked credential matches{" "}
                    <span className="font-mono font-bold">
                      {result.certificateId}
                    </span>
                    .
                  </p>
                </div>
              </div>
            ) : result.status === "revoked" ? (
              <div className="space-y-4">
                <div className="flex items-start gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <ShieldAlert className="h-7 w-7 shrink-0 text-rose-600" />
                  <div>
                    <h2 className="text-lg font-extrabold text-rose-900">
                      Credential Revoked
                    </h2>
                    <p className="mt-1 text-xs text-rose-800">
                      Revoked on{" "}
                      {result.revokedAt
                        ? new Date(result.revokedAt).toLocaleDateString()
                        : "N/A"}{" "}
                      • Reason: {result.reason || "Policy revocation"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <span className="text-xs text-slate-500">Recipient</span>
                    <p className="font-bold text-slate-900">
                      {result.displayNameSnapshot}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <span className="text-xs text-slate-500">Credential</span>
                    <p className="font-bold text-slate-900">
                      {result.titleSnapshot}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <ShieldCheck className="h-7 w-7 shrink-0 text-emerald-600" />
                  <div>
                    <h2 className="text-lg font-extrabold text-emerald-900">
                      Valid 7CodeArena Credential
                    </h2>
                    <p className="text-xs text-emerald-800">
                      Verified authentic • Issuer: {result.issuer || "7CodeArena"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Recipient
                    </span>
                    <p className="mt-1 text-base font-extrabold text-slate-900">
                      {result.displayNameSnapshot}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Certification Track
                    </span>
                    <p className="mt-1 text-base font-extrabold text-slate-900">
                      {result.titleSnapshot}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Opaque Certificate ID
                    </span>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                      {result.certificateId}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Issued Date
                    </span>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {new Date(result.issuedAt).toLocaleDateString()} (v
                      {result.trackVersion || 1})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Award className="h-4 w-4 text-cyan-600" />
                  <span>
                    Only allowlisted public verification fields are displayed.
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {!loading && !certificateId && !result && (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Paste a certificate ID above or scan a certificate QR code to
              inspect credential validity.
            </span>
          </div>
        )}
      </main>

      <Footer2 />
    </div>
  );
}
