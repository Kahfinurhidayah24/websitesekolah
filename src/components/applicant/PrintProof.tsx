import React from 'react';
import { PPDBRegistration } from '../../types';
import { Logo } from '../Logo';
import { formatDateID } from '../../lib/ppdb';
import { fmtDateTime } from './shared';

/** Bukti pendaftaran: tersembunyi di layar, tampil saat dicetak. */
export const PrintProof: React.FC<{ reg: PPDBRegistration; year: string; address: string }> = ({ reg, year, address }) => {
  const rows: [string, string][] = [
    ['Nomor registrasi', reg.registrationNo],
    ['Nama calon siswa', reg.studentName],
    ['NIK', reg.nik],
    ['Tempat, tanggal lahir', `${reg.birthPlace}, ${formatDateID(reg.birthDate)}`],
    ['Jenis kelamin', reg.gender],
    ['Agama', reg.religion],
    ['Alamat', `${reg.address}${reg.rt ? `, RT ${reg.rt}` : ''}${reg.rw ? `/RW ${reg.rw}` : ''}, ${reg.kelurahan}`],
    ['Asal sekolah', reg.previousSchool || '-'],
    ['Orang tua / wali', `${reg.parentName} (${reg.parentPhone})`],
    ['Jalur pendaftaran', reg.path],
    ['Berkas diunggah', ['kk', 'akta', 'foto'].filter((k) => reg.documents[k as 'kk']).map((k) => ({ kk: 'KK', akta: 'Akta', foto: 'Pas foto' })[k as 'kk']).join(', ') || '-'],
    ['Waktu mendaftar', fmtDateTime(reg.createdAt)],
    ['Status saat dicetak', reg.status],
  ];
  return (
    <div className="hidden p-10 text-black print:block">
      <div className="flex items-center gap-4 border-b-4 border-double border-black pb-4">
        <Logo className="h-20 w-20" glow={false} />
        <div>
          <p className="text-xl font-black leading-tight">SDN LUBANG BUAYA 04 PAGI</p>
          <p className="text-xs">{address}</p>
          <p className="mt-1 text-sm font-semibold">Bukti Pendaftaran PPDB Tahun Ajaran {year}</p>
        </div>
      </div>

      <table className="mt-6 w-full text-sm">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-gray-300 align-top">
              <td className="w-52 py-2 pr-4 font-semibold">{k}</td>
              <td className="py-2">: {v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-10 grid grid-cols-2 gap-10 text-center text-sm">
        <div>
          <p>Orang tua / wali,</p>
          <div className="h-20" />
          <p className="border-t border-black pt-1">{reg.parentName}</p>
        </div>
        <div>
          <p>Panitia PPDB,</p>
          <div className="h-20" />
          <p className="border-t border-black pt-1">(.........................................)</p>
        </div>
      </div>

      <p className="mt-8 text-xs">
        Dicetak dari Dashboard Pendaftar PPDB pada {fmtDateTime(new Date().toISOString())}. Simpan dan bawa dokumen ini saat daftar ulang.
      </p>
    </div>
  );
};
