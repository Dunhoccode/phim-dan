import React from 'react';
import {C, FONT} from '../theme';

/**
 * Cân bàn điện tử. Đặt `top` = đáy bình gas (mặt cân). Cao ~ width*0.34.
 * ok: true = xanh (đủ), false = đỏ (thiếu), undefined = trung tính.
 */
export const Scale: React.FC<{
  width: number;
  kg: number | null;
  ok?: boolean;
  flash?: number;
  style?: React.CSSProperties;
}> = ({width, kg, ok, flash = 0, style}) => {
  const mau = ok === true ? C.xanhSang : ok === false ? '#FF5A4E' : '#BFEBD6';
  const fs = Math.min(46, width * 0.15);
  return (
    <div style={{position: 'relative', width, ...style}}>
      {/* mặt cân */}
      <div
        style={{
          height: 22,
          margin: '0 4px',
          borderRadius: '8px 8px 4px 4px',
          background: 'linear-gradient(180deg,#D5DAE0 0%,#9AA3AD 60%,#6B727C 100%)',
          boxShadow: '0 4px 0 #3A414B',
        }}
      />
      {/* thân cân + màn hình */}
      <div
        style={{
          marginTop: 4,
          height: Math.max(84, width * 0.3),
          borderRadius: 14,
          background: 'linear-gradient(180deg,#2B3038 0%,#1C2026 100%)',
          border: '3px solid #3C424B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 14px 26px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            minWidth: width * 0.72,
            padding: '4px 12px',
            borderRadius: 8,
            background: '#070A08',
            border: `2px solid ${ok === false ? 'rgba(255,90,78,0.5)' : 'rgba(43,212,147,0.35)'}`,
            boxShadow: flash > 0 ? `0 0 ${24 * flash}px ${ok === false ? 'rgba(255,60,50,0.8)' : 'rgba(43,212,147,0.8)'}` : undefined,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: fs,
            color: mau,
            letterSpacing: 1,
            fontVariantNumeric: 'tabular-nums',
            textShadow: `0 0 10px ${mau}`,
            whiteSpace: 'nowrap',
          }}
        >
          {kg === null ? '--.- KG' : `${kg.toFixed(1)} KG`}
        </div>
      </div>
    </div>
  );
};
