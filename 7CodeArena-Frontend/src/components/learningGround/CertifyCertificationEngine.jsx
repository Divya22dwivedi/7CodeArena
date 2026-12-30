import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Award,
  Download,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import Header2 from "./Header";
import Footer2 from "./Footer";
import CertifyNav from "./CertifyNav";
import {
  downloadCertificatePdf,
  fetchMyCertificates,
} from "../../utils/certifyApi";

function DeterministicQrSvg({ value }) {
  const size = 9;
  const cells = [];
  let seed = 0;
  for (let i = 0; i < value.length; i += 1) {
    seed = (seed * 31 + value.charCodeAt(i)) % 9973;
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inCorner =
        (r < 3 && c < 3) ||
        (r < 3 && c >= size - 3) ||
        (r >= size - 3 && c < 3);
      const hashBit = ((seed + r * 17 + c * 31) % 5) < 2;
      if (inCorner || hashBit) {
        cells.push({ r, c });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="h-20 w-20 rounded-lg border border-slate-200 bg-white p-1.5"
      aria-label="Verification QR preview"
    >
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.c}
          y={cell.r}
          width={0.9}
          height={0.9}
          fill="#0f172a"
        />
      ))}
    </svg>
  );
}

export default function CertifyCertificationEngine() {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchMyCertificates()
      .then((list) => {
        if (!active) return;
        const safeList = Array.isArray(list) ? list : [];
        setCertificates(safeList);
        if (safeList.length > 0) setSelectedCert(safeList[0]);
      })
      .catch(() => {
        if (active) toast.error("Failed to fetch certificates");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownload = async (cert) => {
    setDownloadingId(cert.certificateId);
    try {
      await downloadCertificatePdf(cert);
      toast.success("Certificate PDF downloaded");
    } catch {
      toast.error("Failed to generate certificate PDF");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header2 />
      <CertifyNav breadcrumb="My Certificates" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Earned Certificates
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Preview credentials, download PDFs, and share public QR
              verification links.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/certify")}
            className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            Browse Certification Tracks
          </button>
        </div>

        {loading ? (
          <div className="h-72 animate-pulse rounded-2xl bg-white" />
        ) : certificates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Award className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-bold text-slate-800">
              No certificates earned yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pass any track certification assessment to earn an issued
              credential.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LIST */}
            <div className="space-y-3 lg:col-span-5">
              {certificates.map((cert) => {
                const isSelected =
                  selectedCert?.certificateId === cert.certificateId;
                const isRevoked = cert.status === "revoked";
                return (
                  <button
                    key={cert.certificateId}
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    className={`w-full cursor-pointer rounded-2xl border p-5 text-left transition ${
                      isSelected
                        ? "border-blue-600 bg-white shadow-md"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            isRevoked
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {isRevoked ? (
                            <ShieldAlert className="h-3 w-3" />
                          ) : (
                            <ShieldCheck className="h-3 w-3" />
                          )}
                          {cert.status}
                        </span>
                        <h3 className="mt-2 text-base font-extrabold text-slate-900">
                          {cert.titleSnapshot}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {cert.certificateId}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {new Date(cert.issuedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* LIVE PREVIEW */}
            {selectedCert && (
              <div className="space-y-4 lg:col-span-7">
                <div className="relative overflow-hidden rounded-2xl border-4 border-slate-900 bg-gradient-to-br from-slate-950 via-[#0e2647] to-slate-900 p-8 text-white shadow-xl">
                  <div className="border border-cyan-400/30 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-bold tracking-[0.2em] text-cyan-300 uppercase">
                        7CodeArena • Verified Credential
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                          selectedCert.status === "revoked"
                            ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40"
                            : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                        }`}
                      >
                        {selectedCert.status}
                      </span>
                    </div>

                    <h2 className="mt-6 text-2xl font-extrabold sm:text-3xl">
                      Certificate of Achievement
                    </h2>
                    <p className="mt-4 text-xs text-slate-300 uppercase">
                      Presented to
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-amber-300">
                      {selectedCert.displayNameSnapshot}
                    </p>

                    <p className="mt-4 text-sm text-slate-300">
                      For successfully completing and passing the certification
                      assessment for
                    </p>
                    <p className="mt-1 text-xl font-bold text-white">
                      {selectedCert.titleSnapshot}
                    </p>

                    <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-6">
                      <div className="space-y-1 text-xs text-slate-300">
                        <p>
                          ID:{" "}
                          <span className="font-mono font-bold text-white">
                            {selectedCert.certificateId}
                          </span>
                        </p>
                        <p>
                          Issued:{" "}
                          {new Date(selectedCert.issuedAt).toLocaleDateString()}
                        </p>
                        {selectedCert.score && (
                          <p>Assessment Score: {selectedCert.score}%</p>
                        )}
                      </div>

                      <DeterministicQrSvg
                        value={selectedCert.certificateId}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/certify/verify/${encodeURIComponent(selectedCert.certificateId)}`
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Public Verification
                  </button>

                  <button
                    type="button"
                    disabled={downloadingId === selectedCert.certificateId}
                    onClick={() => handleDownload(selectedCert)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {downloadingId === selectedCert.certificateId
                      ? "Generating PDF..."
                      : "Download PDF"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer2 />
    </div>
  );
}
