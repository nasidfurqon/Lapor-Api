// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** UC-01 langkah 7: layar Masuk dibuka setelah pendaftaran berhasil (research R-05). */
			registered?: boolean;
			/** UC-02 *a: layar Masuk dibuka setelah sesi berakhir (401) (research R-10). */
			sessionExpired?: boolean;
		}
		// interface Platform {}
	}
}

export {};
