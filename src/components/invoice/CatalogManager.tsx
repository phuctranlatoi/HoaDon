'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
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
import type { ServicePackage } from '@/types/invoice.types';

interface CatalogManagerProps {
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
}

export const CatalogManager: React.FC<CatalogManagerProps> = ({
  packages,
  isLoading,
  error,
  onRefresh,
  onSavePackage,
  onDeletePackage,
}) => {
  const [pkgId, setPkgId] = useState<string | undefined>(undefined);
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgUnit, setPkgUnit] = useState('Gói');
  const [pkgPrice, setPkgPrice] = useState(0);
  const [pkgFormError, setPkgFormError] = useState<string | null>(null);
  const [isSavingPkg, setIsSavingPkg] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServicePackage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const resetPackageForm = () => {
    setPkgId(undefined);
    setPkgName('');
    setPkgDesc('');
    setPkgUnit('Gói');
    setPkgPrice(0);
    setPkgFormError(null);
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDeletePackage(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Quản lý gói dịch vụ ({packages.length})</CardTitle>
            <CardDescription>
              Lưu sẵn các gói Photobooth trên Firebase Firestore để chọn nhanh khi lập hóa đơn.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            className="gap-1.5 self-start sm:self-auto"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>Đồng bộ lại</span>
          </Button>
        </CardHeader>

        <CardContent className="space-y-5">
          {error ? (
            <div className="flex items-start gap-2 rounded-md border border-[#111111] bg-[#FAFAFA] px-4 py-3 text-xs text-[#111111]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[380px_1fr]">
            {/* Add / Edit Package Form */}
            <form
              onSubmit={handleSubmitPackage}
              className="space-y-3 self-start rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-4"
            >
              <div className="text-xs font-semibold uppercase tracking-wide text-[#111111]">
                {pkgId ? 'Chỉnh sửa gói dịch vụ' : 'Thêm gói dịch vụ mới'}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="catalog-pkg-name">Tên gói dịch vụ *</Label>
                <Input
                  id="catalog-pkg-name"
                  placeholder="VD: Gói Photobooth Signature - 3 tiếng"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="catalog-pkg-desc">Mô tả mặc định</Label>
                <Input
                  id="catalog-pkg-desc"
                  placeholder="VD: In ảnh không giới hạn, 2 nhân sự hỗ trợ"
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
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

                <div className="space-y-1.5">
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

              <div className="flex items-center justify-end gap-2 pt-1">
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

            {/* Saved Packages List */}
            <div>
              {packages.length === 0 ? (
                <div className="rounded-md border border-dashed border-[#E5E5E5] py-12 text-center text-xs text-[#737373]">
                  Chưa có gói dịch vụ nào được lưu trên Firebase.
                </div>
              ) : (
                <div className="divide-y divide-[#E5E5E5] rounded-md border border-[#E5E5E5]">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="flex items-start justify-between gap-3 p-3.5 hover:bg-[#FAFAFA]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-[#111111]">
                          {pkg.name}
                        </div>
                        {pkg.description ? (
                          <div className="mt-0.5 text-xs text-[#737373]">
                            {pkg.description}
                          </div>
                        ) : null}
                        <div className="mt-1.5 text-xs font-semibold text-[#111111] tabular-nums">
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
                          onClick={() => setDeleteTarget(pkg)}
                          aria-label={`Xóa gói ${pkg.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa gói dịch vụ?</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa{' '}
              <span className="font-semibold text-[#111111]">
                {deleteTarget?.name}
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
