'use client';

import type { AdminUser } from '@/services/adminClient';
import { PROFILE_OPTIONS, getProfileBadgeClass, getInitialRole } from './admin-profile-options';
import { isUserExemptEligible } from './admin-user-exempt-eligibility';
import { AdminUserStatusBadge } from './admin-user-status-badge';

interface AdminUserRowProps {
  user: AdminUser; editingUser: string | null; newRole: string; savingRole?: boolean; togglingExempt: boolean;
  setNewRole: (v: string) => void; setEditingUser: (v: string | null) => void;
  updateUserRole: (userId: string) => Promise<void>; removeUserAccount: (u: AdminUser) => void;
  onToggleBillingExempt?: (u: AdminUser) => void;
}

function truncate30(val?: string | null): string {
  if (!val) return '-';
  return val.length > 30 ? `${val.slice(0, 30)}...` : val;
}

function AdminUserRowActions({
  user: u, editing, savingRole, updateUserRole, setEditingUser, setNewRole, removeUserAccount,
}: {
  user: AdminUser; editing: boolean; savingRole: boolean;
  updateUserRole: (userId: string) => Promise<void>; setEditingUser: (v: string | null) => void;
  setNewRole: (v: string) => void; removeUserAccount: (u: AdminUser) => void;
}) {
  if (editing) {
    return (
      <>
        <button type="button" disabled={savingRole} aria-busy={savingRole || undefined} onClick={() => updateUserRole(u.id)} className="text-xs font-semibold text-telemetry-volt hover:underline disabled:opacity-50 disabled:cursor-not-allowed">{savingRole ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" disabled={savingRole} onClick={() => setEditingUser(null)} className="text-xs text-telemetry-text-muted hover:underline disabled:opacity-50 disabled:cursor-not-allowed">Cancelar</button>
      </>
    );
  }
  return (
    <>
      <button onClick={() => { setEditingUser(u.id); setNewRole(getInitialRole(u.profile, u.role)); }} className="text-[11px] font-semibold text-telemetry-blue hover:underline">Alterar Perfil</button>
      <button onClick={() => removeUserAccount(u)} className="text-[11px] font-semibold text-telemetry-error hover:underline">Excluir</button>
    </>
  );
}

export function AdminUserRow({
  user: u, editingUser, newRole, savingRole = false,
  setNewRole, setEditingUser, updateUserRole, removeUserAccount,
}: AdminUserRowProps) {
  const isExempt = Boolean(u.billingExempt);
  const eligible = isUserExemptEligible(u);
  const editing = editingUser === u.id;
  const profileText = u.profile || (u.role === 'ANNOTATOR' ? 'ANOTADOR' : u.role);

  return (
    <tr className="hover:bg-telemetry-elevated/30 text-telemetry-text-primary">
      <td className="px-2.5 py-2 font-medium text-telemetry-text-primary truncate" title={u.name}>{u.name}</td>
      <td className="px-2.5 py-2 text-telemetry-text-muted">
        <div className="truncate" title={u.email}>{truncate30(u.email)}</div>
        <div className="truncate text-[11px] opacity-80 tabular-nums" title={u.cpf || '-'}>{truncate30(u.cpf)}</div>
      </td>
      <td className="px-2.5 py-2">
        {editing ? (
          <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="w-full border border-telemetry-border/20 bg-telemetry-card text-telemetry-text-primary rounded px-1.5 py-1 text-xs">
            {PROFILE_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        ) : (
          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-block leading-tight ${getProfileBadgeClass(u.profile, u.role)}`}>{profileText}</span>
        )}
      </td>
      <td className="px-2.5 py-2 text-telemetry-text-muted truncate" title={u.club || '-'}>{u.club || '-'}</td>
      <td className="px-2.5 py-2"><AdminUserStatusBadge status={u.accessStatus} detail={u.accessStatusDetail} /></td>
      <td className="px-2.5 py-2">
        {eligible ? (
          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-block ${isExempt ? 'bg-telemetry-volt/20 text-telemetry-volt' : 'bg-telemetry-elevated text-telemetry-text-muted'}`}>{isExempt ? 'Isento' : 'Ativa'}</span>
        ) : (
          <span className="text-xs text-telemetry-text-muted">-</span>
        )}
      </td>
      <td className="px-2.5 py-2 text-right">
        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
          <AdminUserRowActions user={u} editing={editing} savingRole={savingRole} updateUserRole={updateUserRole} setEditingUser={setEditingUser} setNewRole={setNewRole} removeUserAccount={removeUserAccount} />
        </div>
      </td>
    </tr>
  );
}
