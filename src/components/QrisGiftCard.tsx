import { useEffect, useState } from 'react';
import { Download, Maximize2, QrCode, X } from 'lucide-react';
import QRCode from 'qrcode';
import { InvitationData } from '../types/invitation';

interface QrisGiftCardProps {
  data: InvitationData;
}

function tlv(tag: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${tag}${len}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildFallbackQrisPayload(merchantName: string, nmid: string): string {
  const cleanMerchant = (merchantName || 'Aqiqah Atharrazza').replace(/[^\w\s.-]/g, '').slice(0, 25);
  const cleanNmid = (nmid || 'ID1020068912345').replace(/\s+/g, '').slice(0, 19);
  const merchantAccount = tlv('00', 'ID.CO.QRIS.WWW') + tlv('01', cleanNmid) + tlv('03', 'UMI');
  const body =
    tlv('00', '01') +
    tlv('01', '11') +
    tlv('26', merchantAccount) +
    tlv('52', '5999') +
    tlv('53', '360') +
    tlv('58', 'ID') +
    tlv('59', cleanMerchant || 'Tasyakuran Aqiqah') +
    tlv('60', 'MAKASSAR') +
    tlv('61', '90111') +
    '6304';
  return body + crc16Ccitt(body);
}

function QrisLogo() {
  return (
    <div className="inline-flex items-center gap-2.5" aria-label="QRIS Pembayaran Digital">
      <svg
        width="44"
        height="34"
        viewBox="0 0 56 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="56" height="40" rx="6" fill="#0F273B" />
        <rect x="7" y="8" width="12" height="12" rx="1.5" stroke="#DFBE7A" strokeWidth="2" />
        <rect x="11" y="12" width="4" height="4" fill="#DFBE7A" />
        <rect x="37" y="8" width="12" height="12" rx="1.5" stroke="#DFBE7A" strokeWidth="2" />
        <rect x="41" y="12" width="4" height="4" fill="#DFBE7A" />
        <rect x="7" y="23" width="12" height="10" rx="1.5" stroke="#DFBE7A" strokeWidth="2" />
        <rect x="24" y="9" width="8" height="4" rx="1" fill="#C92A2A" />
        <rect x="24" y="17" width="8" height="4" rx="1" fill="#FAF5EA" />
        <rect x="24" y="25" width="14" height="4" rx="1" fill="#DFBE7A" />
        <rect x="42" y="25" width="7" height="8" rx="1" fill="#C92A2A" />
      </svg>
      <div className="text-left leading-tight">
        <p className="text-base font-bold tracking-wider text-[#0F273B]">QRIS</p>
        <p className="text-[11px] text-[#4A5D4E]">QR Code Indonesian Standard</p>
      </div>
    </div>
  );
}

export function QrisGiftCard({ data }: QrisGiftCardProps) {
  const merchantName = data.qrisMerchantName?.trim() || `Aqiqah ${data.babyFullName}`;
  const nmid = data.qrisNmid?.trim() || 'ID1020068912345';
  const customImageUrl = data.qrisImageUrl?.trim() || '';
  const payload =
    data.qrisPayload?.trim() || buildFallbackQrisPayload(merchantName, nmid);

  const [generatedQrUrl, setGeneratedQrUrl] = useState<string>('');
  const [customImageError, setCustomImageError] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useEffect(() => {
    setCustomImageError(false);
  }, [customImageUrl]);

  useEffect(() => {
    let active = true;
    void QRCode.toDataURL(payload, {
      width: 440,
      margin: 2,
      color: {
        dark: '#0F273B',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setGeneratedQrUrl(url);
      })
      .catch(() => {
        if (active) setGeneratedQrUrl('');
      });

    return () => {
      active = false;
    };
  }, [payload]);

  const activeQrSrc =
    customImageUrl && !customImageError ? customImageUrl : generatedQrUrl;

  const handleDownloadQris = () => {
    if (!activeQrSrc) return;

    // Render framed QRIS PNG card with merchant header & NMID for easy mobile wallet import
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = activeQrSrc;
      fallbackLink.download = `qris-aqiqah-${data.babyNickname.toLowerCase()}.png`;
      fallbackLink.click();
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Navy header band
      ctx.fillStyle = '#0F273B';
      ctx.fillRect(0, 0, canvas.width, 108);

      ctx.fillStyle = '#DFBE7A';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('QRIS · TANDA TERIMA KASIH', canvas.width / 2, 48);

      ctx.fillStyle = '#FAF5EA';
      ctx.font = '18px sans-serif';
      ctx.fillText(merchantName, canvas.width / 2, 82);

      // QR Code centered
      ctx.drawImage(img, 70, 134, 420, 420);

      // NMID footer
      ctx.fillStyle = '#122B40';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(`NMID: ${nmid}`, canvas.width / 2, 594);

      ctx.fillStyle = '#4A5D4E';
      ctx.font = '15px sans-serif';
      ctx.fillText('Scan via DANA, GoPay, OVO, ShopeePay, atau Mobile Banking', canvas.width / 2, 628);

      try {
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `qris-aqiqah-${data.babyNickname.toLowerCase()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch {
        const directLink = document.createElement('a');
        directLink.href = activeQrSrc;
        directLink.download = `qris-aqiqah-${data.babyNickname.toLowerCase()}.png`;
        directLink.click();
      }
    };
    img.onerror = () => {
      const directLink = document.createElement('a');
      directLink.href = activeQrSrc;
      directLink.download = `qris-aqiqah-${data.babyNickname.toLowerCase()}.png`;
      directLink.click();
    };
    img.src = activeQrSrc;
  };

  return (
    <>
      <div className="mt-6 bg-[#FDFBF6] border border-[#C99E52]/45 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
        <div className="flex-1 text-center md:text-left space-y-3">
          <div className="flex justify-center md:justify-start pb-3 border-b border-[#C99E52]/25">
            <QrisLogo />
          </div>

          <div className="space-y-1 pt-1">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F7363] font-semibold">
              Penerima QRIS
            </p>
            <p className="font-serif text-2xl sm:text-3xl font-normal text-[#0F273B]">
              {merchantName}
            </p>
            <p className="text-xs text-[#936829] font-semibold tabular-nums">
              NMID: {nmid}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-[#3D4C53] leading-relaxed max-w-md mx-auto md:mx-0">
            Pindai kode QR atau unduh gambar QRIS untuk pengiriman kado cashless melalui GoPay, OVO, DANA, ShopeePay, LinkAja, maupun aplikasi Mobile Banking.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              disabled={!activeQrSrc}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] disabled:opacity-50 border border-[#C99E52]/45 rounded-lg transition-colors whitespace-nowrap"
            >
              <Maximize2 className="w-4 h-4 text-[#DFBE7A]" />
              <span>Perbesar QRIS</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadQris}
              disabled={!activeQrSrc}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F273B] bg-[#F2E8D5] hover:bg-[#E5D4B7] disabled:opacity-50 border border-[#C99E52]/45 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#936829]" />
              <span>Unduh Gambar QRIS</span>
            </button>
          </div>
        </div>

        {/* Scannable QR Code Frame */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            aria-label="Perbesar QR Code QRIS"
            className="group relative bg-white p-3.5 rounded-2xl border border-[#C99E52]/40 shadow-[0_12px_28px_-16px_rgba(15,39,59,0.28)] hover:border-[#0F273B]/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52]"
          >
            {activeQrSrc ? (
              <img
                src={activeQrSrc}
                alt={`QR Code QRIS ${merchantName}`}
                referrerPolicy="no-referrer"
                onError={() => setCustomImageError(true)}
                className="w-44 h-44 sm:w-48 sm:h-48 object-contain"
              />
            ) : (
              <div className="w-44 h-44 sm:w-48 sm:h-48 flex flex-col items-center justify-center gap-2 bg-[#FAF5EA] rounded-xl text-[#4A5D4E]">
                <QrCode className="w-10 h-10 text-[#936829]" />
                <span className="text-xs font-medium">Menyiapkan QRIS...</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Enlarged QRIS Modal for Easy Scanning */}
      {isZoomOpen && activeQrSrc && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#091926]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qris-zoom-title"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="bg-[#FDFBF6] border border-[#C99E52]/55 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#C99E52]/25 pb-3">
              <div className="text-left">
                <h4 id="qris-zoom-title" className="text-sm font-bold text-[#0F273B]">
                  QRIS Pembayaran Digital
                </h4>
                <p className="text-xs text-[#4A5D4E]">{merchantName}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Tutup tampilan QRIS"
                className="p-1.5 rounded-lg text-[#3D4C53] hover:bg-[#F2E8D5] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#C99E52]/30 inline-block">
              <img
                src={activeQrSrc}
                alt={`QR Code QRIS ${merchantName}`}
                referrerPolicy="no-referrer"
                className="w-64 h-64 object-contain mx-auto"
              />
            </div>

            <p className="text-xs text-[#936829] font-semibold tabular-nums">
              NMID: {nmid}
            </p>

            <button
              type="button"
              onClick={handleDownloadQris}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FAF5EA] bg-[#0F273B] hover:bg-[#173752] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#DFBE7A]" />
              <span>Simpan Gambar QRIS ke Galeri</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
