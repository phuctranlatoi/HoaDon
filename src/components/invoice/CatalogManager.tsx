'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { UNIT_SUGGESTIONS } from '@/constants/invoice.constants';
import { formatNumberVN, formatVND, parseNumericInput } from '@/lib/currency';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SavedCustomer, ServicePackage } from '@/types/invoice.types';

interface CatalogManagerProps {
  customers: SavedCustomer[];
  packages: ServicePackage[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSavePackage: (pkg: {
    id?: string;
    name: string;
    description: string;
    unit: string;
    unitPrice: number;
  }) => Promise<void>;
  onDeletePackage: (id: string) => Promise<void>;
  onSaveCustomer: (customer: {
    id?: string;
    name: string;
    phone: string;
    address: string;
    email: string;
  }) => Promise<void>;
  onDeleteCustomer: (id: string) => Promise<void>;
  onUseCustomer: (customer: SavedCustomer) => void;
}

export const CatalogManager: React.FC<CatalogManagerProps> = ({
  customers,
  packages,
  isLoading,
  error,
  onRefresh,
  onSavePackage,
  onDeletePackage,
  onSaveCustomer,
  onDeleteCustomer,
  onUseCustomer,
}) => {
  // Package editor state
  const [pkgId, setPkgId] = useState<string | undefined>(undefined);
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgUnit, setPkgUnit] = useState('Gói');
  const [pkgPrice, setPkgPrice] = useState(0);
  const [pkgFormError, setPkgFormError] = useState<string | null>(null);
  const [isSavingPkg, setIsSavingPkg] = useState(false);

  // Customer editor state
  const [custId, setCustId] = useState<string | undefined>(undefined);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custFormError, setCustFormError] = useState<string | null>(null);
  const [isSavingCust, setIsSavingCust] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'package'; id: string; label: string }
    | { kind: 'customer'; id: string; label: string }
    | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const resetPackageForm = () => {
    setPkgId(undefined);
    setPkgName('');
    setPkgDesc('');
    setPkgUnit('Gói');
    setPkgPrice(0);
    setPkgFormError(null);
  };

  const resetCustomerForm = () => {
    setCustId(undefined);
    setCustName('');
    setCustPhone('');
    setCustAddress('');
    setCustEmail('');
    setCustFormError(null);
  };

  const handleSubmitPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) {
      setPkgFormError('Vui lòng nhập tên gói dịch vụ.');
      return;
    }
    setPkgFormError(null);
    setIsSavingPkg(true);
    try {
      await onSavePackage({
        id: pkgId,
        name: pkgName.trim(),
        description: pkgDesc.trim(),
        unit: pkgUnit.trim() || 'Gói',
        unitPrice: pkgPrice,
      });
      resetPackageForm();
    } catch {
      setPkgFormError('Không thể lưu gói dịch vụ lên Firebase.');
    } finally {
      setIsSavingPkg(false);
    }
  };

  const handleSubmitCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) {
      setCustFormError('Vui lòng nhập tên khách hàng.');
      return;
    }
    setCustFormError(null);
    setIsSavingCust(true);
    try {
      await onSaveCustomer({
        id: custId,
        name: custName.trim(),
        phone: custPhone.trim(),
        address: custAddress.trim(),
        email: custEmail.trim(),
      });
      resetCustomerForm();
    } catch {
      setCustFormError('Không thể lưu khách hàng lên Firebase.');
    } finally {
      setIsSavingCust(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.kind === 'package') {
        await onDeletePackage(deleteTarget.id);
      } else {
        await onDeleteCustomer(deleteTarget.id);
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E5E5] bg-white px-5 py-3">
        <div className="text-xs text-[#737373]">
          Dữ liệu gói dịch vụ và danh bạ khách hàng được đồng bộ trực tiếp với{' '}
          <span className="font-semibold text-[#111111]">Firebase Firestore</span>.
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isLoading}
          className="gap-1.5"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span>Đồng bộ lại</span>
        </Button>
      </div>

      {error ? (
        <div className="flex items-start gap-2 rounded-md border border-[#111111] bg-white px-4 py-3 text-xs text-[#111111]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Packages Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Gói dịch vụ ({packages.length})</CardTitle>
            <CardDescription>
              Lưu sẵn các gói Photobooth để chọn nhanh khi lập hóa đơn.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={handleSubmitPackage}
              className="space-y-3 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="catalog-pkg-name">Tên gói dịch vụ *</Label>
                  <Input
                    id="catalog-pkg-name"
                    placeholder="VD: Gói Photobooth Signature - 3 tiếng"
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="catalog-pkg-desc">Mô tả mặc định</Label>
                  <Input
                    id="catalog-pkg-desc"
                    placeholder="VD: In ảnh không giới hạn, 2 nhân sự hỗ trợ"
                    value={pkgDesc}
                    onChange={(e) => setPkgDesc(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="catalog-pkg-unit">Đơn vị tính</Label>
                  <Input
                    id="catalog-pkg-unit"
                    list="catalog-unit-suggestions"
                    value={pkgUnit}
                    onChange={(e) => setPkgUnit(e.target.value)}
                  />
                  <datalist id="catalog-unit-suggestions">
                    {UNIT_SUGGESTIONS.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="catalog-pkg-price">Đơn giá (VND)</Label>
                  <Input
                    id="catalog-pkg-price"
                    inputMode="numeric"
                    className="text-right tabular-nums"
                    placeholder="0"
                    value={pkgPrice > 0 ? formatNumberVN(pkgPrice) : ''}
                    onChange={(e) =>
                      setPkgPrice(parseNumericInput(e.target.value))
                    }
                  />
                </div>
              </div>

              {pkgFormError ? (
                <p className="text-xs font-medium text-[#111111]">
                  {pkgFormError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2">
                {pkgId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetPackageForm}
                  >
                    Hủy sửa
                  </Button>
                ) : null}
                <Button type="submit" size="sm" disabled={isSavingPkg}>
                  {isSavingPkg ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{pkgId ? 'Cập nhật gói' : 'Thêm gói mới'}</span>
                </Button>
              </div>
            </form>

            {packages.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#737373]">
                Chưa có gói dịch vụ nào được lưu.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E5E5] rounded-md border border-[#E5E5E5]">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-start justify-between gap-3 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#111111]">
                        {pkg.name}
                      </div>
                      {pkg.description ? (
                        <div className="text-xs text-[#737373]">
                          {pkg.description}
                        </div>
                      ) : null}
                      <div className="mt-1 text-xs font-medium text-[#111111] tabular-nums">
                        {formatVND(pkg.unitPrice)} / {pkg.unit}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setPkgId(pkg.id);
                          setPkgName(pkg.name);
                          setPkgDesc(pkg.description);
                          setPkgUnit(pkg.unit);
                          setPkgPrice(pkg.unitPrice);
                        }}
                        aria-label={`Sửa gói ${pkg.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setDeleteTarget({
                            kind: 'package',
                            id: pkg.id,
                            label: pkg.name,
                          })
                        }
                        aria-label={`Xóa gói ${pkg.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customers Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Danh bạ khách hàng ({customers.length})</CardTitle>
            <CardDescription>
              Tự động lưu khi lưu hóa đơn hoặc thêm thủ công tại đây.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              onSubmit={handleSubmitCustomer}
              className="space-y-3 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="catalog-cust-name">
                    Tên khách hàng / Đơn vị *
                  </Label>
                  <Input
                    id="catalog-cust-name"
                    placeholder="VD: Nguyễn Văn A / Công ty ABC"
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="catalog-cust-phone">Số điện thoại</Label>
                  <Input
                    id="catalog-cust-phone"
                    placeholder="VD: 0901 234 567"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="catalog-cust-email">Email</Label>
                  <Input
                    id="catalog-cust-email"
                    type="email"
                    placeholder="khachhang@example.com"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="catalog-cust-address">Địa chỉ</Label>
                  <Input
                    id="catalog-cust-address"
                    placeholder="VD: Cao Lãnh, Đồng Tháp"
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                  />
                </div>
              </div>

              {custFormError ? (
                <p className="text-xs font-medium text-[#111111]">
                  {custFormError}
                </p>
              ) : null}

              <div className="flex items-center justify-end gap-2">
                {custId ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetCustomerForm}
                  >
                    Hủy sửa
                  </Button>
                ) : null}
                <Button type="submit" size="sm" disabled={isSavingCust}>
                  {isSavingCust ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>
                    {custId ? 'Cập nhật khách hàng' : 'Thêm khách hàng'}
                  </span>
                </Button>
              </div>
            </form>

            {customers.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#737373]">
                Chưa có khách hàng nào được lưu.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E5E5] rounded-md border border-[#E5E5E5]">
                {customers.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-3 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#111111]">
                        {c.name}
                      </div>
                      <div className="text-xs text-[#737373]">
                        {[c.phone, c.email].filter(Boolean).join(' • ') ||
                          'Không có SĐT/Email'}
                      </div>
                      {c.address ? (
                        <div className="text-xs text-[#737373]">
                          {c.address}
                        </div>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onUseCustomer(c)}
                        title="Điền vào hóa đơn hiện tại"
                        className="h-8 gap-1 px-2 text-xs"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Dùng</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setCustId(c.id);
                          setCustName(c.name);
                          setCustPhone(c.phone);
                          setCustAddress(c.address);
                          setCustEmail(c.email);
                        }}
                        aria-label={`Sửa khách hàng ${c.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setDeleteTarget({
                            kind: 'customer',
                            id: c.id,
                            label: c.name,
                          })
                        }
                        aria-label={`Xóa khách hàng ${c.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {deleteTarget?.kind === 'package'
                ? 'Xóa gói dịch vụ?'
                : 'Xóa khách hàng?'}
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa{' '}
              <span className="font-semibold text-[#111111]">
                {deleteTarget?.label}
              </span>{' '}
              khỏi Firebase Firestore?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="default"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              <span>Xác nhận xóa</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
