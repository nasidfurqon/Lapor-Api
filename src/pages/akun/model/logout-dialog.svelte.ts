/** Keadaan tampilan LogoutDialog (S3c); data-model.md (UC-11 FR-004; semula UC-04 FR-004b). */
export const logoutDialogView = $state<{ open: boolean }>({ open: false });

/** LogoutDialog «boundary» — class-UC-11, semula class-UC-04 (S3c Keluar dari Akun). */
export const logoutDialog = {
	/** AP -> LD : open() — dari halaman Akun (UC-11 langkah 5, FR-004) */
	open(): void {
		logoutDialogView.open = true;
	},
	/** LD -> LD : close() — Tidak; juga setelah Ya */
	close(): void {
		logoutDialogView.open = false;
	}
};
