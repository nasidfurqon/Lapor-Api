/** Keadaan tampilan LogoutDialog (S3c); data-model.md (UC-04 FR-004b). */
export const logoutDialogView = $state<{ open: boolean }>({ open: false });

/** LogoutDialog «boundary» — class-UC-04 (S3c Keluar dari Akun). */
export const logoutDialog = {
	/** AP -> LD : open() — dari halaman Akun (UC-02 FR-014) */
	open(): void {
		logoutDialogView.open = true;
	},
	/** LD -> LD : close() — Tidak; juga setelah Ya */
	close(): void {
		logoutDialogView.open = false;
	}
};
