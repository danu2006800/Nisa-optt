import { useState } from 'react';
import { MessageCircle, Phone, Trash2 } from 'lucide-react';
import { buildWhatsAppUrl, formatFirestoreDate } from '../../lib/storeData';
import type {
  Appointment,
  AppointmentStatus,
  ContactEnquiry,
  EnquiryStatus,
} from '../../lib/types';

interface AdminAppointmentsTabProps {
  appointments: Appointment[];
  enquiries: ContactEnquiry[];
  whatsappNumber: string;
  loading: boolean;
  onUpdateAppointmentStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  onDeleteAppointment: (id: string) => Promise<void>;
  onUpdateEnquiryStatus: (id: string, status: EnquiryStatus) => Promise<void>;
  onDeleteEnquiry: (id: string) => Promise<void>;
}

export function AdminAppointmentsTab({
  appointments,
  enquiries,
  whatsappNumber,
  loading,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onUpdateEnquiryStatus,
  onDeleteEnquiry,
}: AdminAppointmentsTabProps) {
  const [view, setView] = useState<'appointments' | 'enquiries'>('appointments');
  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'appointment' | 'enquiry';
    id: string;
    label: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      if (confirmDelete.type === 'appointment') {
        await onDeleteAppointment(confirmDelete.id);
      } else {
        await onDeleteEnquiry(confirmDelete.id);
      }
      setConfirmDelete(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#07172F]">
            Appointments &amp; Enquiries
          </h2>
          <p className="text-sm text-slate-600">
            Review eye examination requests and general messages from website visitors.
          </p>
        </div>

        <div className="inline-flex border border-slate-300 bg-white p-1">
          <button
            type="button"
            onClick={() => setView('appointments')}
            className={`px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              view === 'appointments' ? 'bg-[#07172F] text-white' : 'text-slate-600 hover:text-[#07172F]'
            }`}
          >
            Eye Tests ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => setView('enquiries')}
            className={`px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              view === 'enquiries' ? 'bg-[#07172F] text-white' : 'text-slate-600 hover:text-[#07172F]'
            }`}
          >
            Messages ({enquiries.length})
          </button>
        </div>
      </div>

      {view === 'appointments' ? (
        <div className="overflow-x-auto border border-slate-200 bg-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading appointments...</div>
          ) : appointments.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-slate-500">
              No eye testing appointment enquiries received yet.
            </div>
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F3F4F6] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Requested Slot</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((appt) => {
                  const waReply = buildWhatsAppUrl(
                    appt.phone,
                    `Hello ${appt.customerName}, this is Nisa Optics regarding your eye examination enquiry for ${appt.preferredDate} (${appt.preferredTime}).`
                  );
                  return (
                    <tr key={appt.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#07172F]">{appt.customerName}</p>
                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-600">
                          <a href={`tel:${appt.phone}`} className="inline-flex items-center gap-1 hover:text-[#07172F] tabular-nums">
                            <Phone className="h-3 w-3" />
                            <span>{appt.phone}</span>
                          </a>
                          {waReply && whatsappNumber && (
                            <a
                              href={waReply}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Submitted {formatFirestoreDate(appt.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <p className="font-semibold tabular-nums">{appt.preferredDate}</p>
                        <p className="text-slate-500">{appt.preferredTime}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 max-w-[220px]">
                        {appt.message || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for ${appt.customerName}`}
                          value={appt.status}
                          onChange={(e) =>
                            onUpdateAppointmentStatus(appt.id, e.target.value as AppointmentStatus)
                          }
                          className={`min-h-[34px] border px-2.5 text-xs font-semibold ${
                            appt.status === 'completed'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : appt.status === 'confirmed'
                                ? 'border-blue-300 bg-blue-50 text-blue-900'
                                : 'border-amber-300 bg-amber-50 text-amber-900'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              type: 'appointment',
                              id: appt.id,
                              label: appt.customerName,
                            })
                          }
                          aria-label={`Delete appointment for ${appt.customerName}`}
                          className="inline-flex h-8 w-8 items-center justify-center border border-slate-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 bg-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading messages...</div>
          ) : enquiries.length === 0 ? (
            <div className="px-6 py-14 text-center text-sm text-slate-500">
              No contact messages received yet.
            </div>
          ) : (
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F3F4F6] text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#07172F]">{enq.name}</p>
                      <a href={`tel:${enq.phone}`} className="text-xs text-slate-600 hover:text-[#07172F] tabular-nums">
                        {enq.phone}
                      </a>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatFirestoreDate(enq.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 max-w-md whitespace-pre-line">
                      {enq.message}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for message from ${enq.name}`}
                        value={enq.status}
                        onChange={(e) =>
                          onUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        className={`min-h-[34px] border px-2.5 text-xs font-semibold ${
                          enq.status === 'reviewed'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-amber-300 bg-amber-50 text-amber-900'
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            type: 'enquiry',
                            id: enq.id,
                            label: enq.name,
                          })
                        }
                        aria-label={`Delete message from ${enq.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center border border-slate-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07172F]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white p-6 shadow-xl">
            <h3 className="font-display text-xl font-semibold text-[#07172F]">
              Delete Record?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Remove this {confirmDelete.type} from{' '}
              <span className="font-semibold text-[#07172F]">{confirmDelete.label}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] border border-slate-300 px-4 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === confirmDelete.id}
                onClick={handleConfirmDelete}
                className="min-h-[40px] bg-rose-700 px-5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60 cursor-pointer"
              >
                {busyId === confirmDelete.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
