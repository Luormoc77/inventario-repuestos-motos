
// this file is generated — do not edit it


declare module "svelte/elements" {
	export interface HTMLAttributes<T> {
		'data-sveltekit-keepfocus'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-noscroll'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-preload-code'?:
			| true
			| ''
			| 'eager'
			| 'viewport'
			| 'hover'
			| 'tap'
			| 'off'
			| undefined
			| null;
		'data-sveltekit-preload-data'?: true | '' | 'hover' | 'tap' | 'off' | undefined | null;
		'data-sveltekit-reload'?: true | '' | 'off' | undefined | null;
		'data-sveltekit-replacestate'?: true | '' | 'off' | undefined | null;
	}
}

export {};


declare module "$app/types" {
	export interface AppTypes {
		RouteId(): "/" | "/cotizacion" | "/inventario" | "/inventario/entradas" | "/inventario/gestion" | "/inventario/gestion/crear" | "/inventario/gestion/editar" | "/inventario/gestion/editar/[id]" | "/inventario/kardex" | "/inventario/kardex/[id]" | "/inventario/salidas";
		RouteParams(): {
			"/inventario/gestion/editar/[id]": { id: string };
			"/inventario/kardex/[id]": { id: string }
		};
		LayoutParams(): {
			"/": { id?: string };
			"/cotizacion": Record<string, never>;
			"/inventario": { id?: string };
			"/inventario/entradas": Record<string, never>;
			"/inventario/gestion": { id?: string };
			"/inventario/gestion/crear": Record<string, never>;
			"/inventario/gestion/editar": { id?: string };
			"/inventario/gestion/editar/[id]": { id: string };
			"/inventario/kardex": { id?: string };
			"/inventario/kardex/[id]": { id: string };
			"/inventario/salidas": Record<string, never>
		};
		Pathname(): "/" | "/cotizacion" | "/cotizacion/" | "/inventario" | "/inventario/" | "/inventario/entradas" | "/inventario/entradas/" | "/inventario/gestion" | "/inventario/gestion/" | "/inventario/gestion/crear" | "/inventario/gestion/crear/" | "/inventario/gestion/editar" | "/inventario/gestion/editar/" | `/inventario/gestion/editar/${string}` & {} | `/inventario/gestion/editar/${string}/` & {} | "/inventario/kardex" | "/inventario/kardex/" | `/inventario/kardex/${string}` & {} | `/inventario/kardex/${string}/` & {} | "/inventario/salidas" | "/inventario/salidas/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/robots.txt" | string & {};
	}
}