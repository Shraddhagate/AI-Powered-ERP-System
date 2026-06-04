'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { Header } from '@/components/layout/header';
import { SearchFilterBar } from '@/components/ui/search-filter-bar';
import { formatDate } from '@/lib/utils';
import { ShieldCheck, ShieldOff, UserCheck, UserX } from 'lucide-react';

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
  isActive: boolean;
  createdAt: string;
};

const ROLE_STYLES = {
  ADMIN: 'bg-purple-100 text-purple-700',
  MANAGER: 'bg-blue-100 text-blue-700',
  EMPLOYEE: 'bg-gray-100 text-gray-600',
};

const ROLES = ['ADMIN', 'MANAGER', 'EMPLOYEE'] as const;

export default function UsersPage() {
  const qc = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getUsers,
  });

  const updateUser = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { role?: string; isActive?: boolean } }) =>
      usersApi.updateUser(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success('User updated');
    },
    onError: (err: any) => toast.error(String(err)),
  });

  const handleRoleChange = (user: User, role: string) => {
    if (role === user.role) return;
    toast(`Change ${user.firstName}'s role to ${role}?`, {
      action: {
        label: 'Confirm',
        onClick: () => updateUser.mutate({ id: user.id, data: { role } }),
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const handleToggleActive = (user: User) => {
    if (user.id === currentUser?.id) {
      toast.error('You cannot deactivate your own account');
      return;
    }
    const action = user.isActive ? 'deactivate' : 'reactivate';
    toast(`${action.charAt(0).toUpperCase() + action.slice(1)} ${user.firstName}?`, {
      action: {
        label: 'Confirm',
        onClick: () => updateUser.mutate({ id: user.id, data: { isActive: !user.isActive } }),
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  const userList: User[] = Array.isArray(users) ? users : (users as any)?.data ?? [];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return userList.filter((u) => {
      const matchesSearch =
        !q ||
        u.firstName.toLowerCase().includes(q) ||
        u.lastName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = !roleFilter || u.role === roleFilter;
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'active' && u.isActive) ||
        (statusFilter === 'inactive' && !u.isActive);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [userList, search, roleFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: userList.length,
    active: userList.filter((u) => u.isActive).length,
    admins: userList.filter((u) => u.role === 'ADMIN').length,
  }), [userList]);

  return (
    <div>
      <Header title="User Management" subtitle="Manage workspace members and permissions" />
      <div className="p-6 space-y-6">

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Members', value: stats.total, icon: UserCheck, color: 'bg-blue-50 text-blue-600' },
            { label: 'Active', value: stats.active, icon: ShieldCheck, color: 'bg-green-50 text-green-600' },
            { label: 'Admins', value: stats.admins, icon: ShieldOff, color: 'bg-purple-50 text-purple-600' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 shadow-sm">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by name or email…"
          filters={[
            {
              key: 'role',
              placeholder: 'All Roles',
              options: ROLES.map((r) => ({ value: r, label: r.charAt(0) + r.slice(1).toLowerCase() })),
            },
            {
              key: 'status',
              placeholder: 'All Statuses',
              options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ],
            },
          ]}
          filterValues={{ role: roleFilter, status: statusFilter }}
          onFilterChange={(key, val) => {
            if (key === 'role') setRoleFilter(val);
            else setStatusFilter(val);
          }}
          resultCount={filtered.length}
          totalCount={userList.length}
        />

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Member', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((user) => {
                  const isSelf = user.id === currentUser?.id;
                  return (
                    <tr key={user.id} className={`transition-colors ${!user.isActive ? 'opacity-50 bg-gray-50' : 'hover:bg-gray-50'}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user.firstName[0]}{user.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                              {isSelf && <span className="ml-1.5 text-xs text-blue-500 font-normal">(you)</span>}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-gray-500">{user.email}</td>

                      <td className="px-4 py-3">
                        {currentUser?.role === 'ADMIN' && !isSelf ? (
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user, e.target.value)}
                            disabled={updateUser.isPending}
                            className={`text-xs font-semibold px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${ROLE_STYLES[user.role]}`}
                          >
                            {ROLES.map((r) => (
                              <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>
                            ))}
                          </select>
                        ) : (
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${ROLE_STYLES[user.role]}`}>
                            {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-red-400'}`} />
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(user.createdAt)}</td>

                      <td className="px-4 py-3">
                        {!isSelf && currentUser?.role === 'ADMIN' && (
                          <button
                            onClick={() => handleToggleActive(user)}
                            disabled={updateUser.isPending}
                            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                              user.isActive
                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                : 'bg-green-50 text-green-700 hover:bg-green-100'
                            }`}
                          >
                            {user.isActive
                              ? <><UserX className="w-3.5 h-3.5" /> Deactivate</>
                              : <><UserCheck className="w-3.5 h-3.5" /> Reactivate</>}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                      {userList.length === 0 ? 'No users in this workspace' : 'No users match your search'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-xs text-gray-400">
          Only Admins can change roles or deactivate members. Invite new users via <code className="bg-gray-100 px-1 rounded">POST /auth/register</code>.
        </p>
      </div>
    </div>
  );
}
