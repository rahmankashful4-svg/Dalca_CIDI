import { OrderRecord } from '../types';
import { formatRM, ORDER_TYPE_LABELS } from './constants';

export function buildWhatsAppMessage(order: OrderRecord, businessName: string): string {
  const deliveryLabel =
    order.deliveryMethod === 'ambil_sendiri'
      ? 'Ambil Sendiri'
      : 'Penghantaran (sila sahkan caj & lokasi)';

  const lines: string[] = [
    `Salam Dalca CIDI (${businessName}), saya ingin membuat tempahan:`,
    '',
    `No. Rujukan: ${order.refCode}`,
    `Kategori: ${ORDER_TYPE_LABELS[order.orderType]}`,
    `Menu: ${order.menuChoice}`,
  ];

  if (order.orderType === 'set_individu') {
    lines.push('Hari Tempahan: Sabtu / Ahad sahaja');
    lines.push(`Kuantiti: ${order.quantity} set`);
    lines.push(`Harga Seunit: ${formatRM(order.unitPrice)} / set`);
    lines.push(`Anggaran Jumlah: ${formatRM(order.estimatedTotal)}`);
  } else if (order.orderType === 'katering') {
    lines.push(`Anggaran Tetamu: ${order.quantity} orang`);
    lines.push(`Jenis Majlis: ${order.eventType}`);
    lines.push('Harga: Mohon sebut harga khas mengikut jumlah orang & keperluan majlis');
  } else {
    lines.push(`Anggaran Tetamu: ${order.quantity} orang`);
    lines.push(`Jenis Majlis: ${order.eventType}`);
    lines.push('Bahan Mentah: Disediakan sepenuhnya oleh pihak LEGEND');
    lines.push('Jenis Caj: Upah memasak sahaja');
    lines.push('Harga Upah: Mohon sebut harga melalui WhatsApp');
  }

  lines.push('');
  lines.push(`Nama Pelanggan: ${order.customerName}`);
  lines.push(`No. Telefon: ${order.customerPhone}`);
  lines.push(`Tarikh Diperlukan: ${order.eventDate}`);
  lines.push(`Kaedah: ${deliveryLabel}`);

  if (order.deliveryAddress) {
    lines.push(`Alamat / Lokasi: ${order.deliveryAddress}`);
  }
  if (order.notes) {
    lines.push(`Catatan Tambahan: ${order.notes}`);
  }

  lines.push('');
  lines.push('Terima kasih. Mohon pengesahan tempahan.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
