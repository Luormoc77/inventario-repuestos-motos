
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
		RouteId(): "/" | "/admin" | "/admin/usuarios" | "/cotizacion" | "/cotizacion/historial" | "/entidades" | "/facturacion" | "/facturacion/historial" | "/facturacion/nueva" | "/inventario" | "/inventario/entradas" | "/inventario/gestion" | "/inventario/gestion/crear" | "/inventario/gestion/editar" | "/inventario/gestion/editar/[id]" | "/inventario/kardex" | "/inventario/kardex/[id]" | "/inventario/salidas" | "/login" | "/reportes" | "/reportes/cartera" | "/reportes/inventario" | "/reportes/ventas" | "/sedes" | "/taller" | "/taller/marcas" | "/taller/ordenes" | "/taller/ordenes/editar" | "/taller/ordenes/editar/[id]" | "/taller/ordenes/nueva" | "/taller/tecnicos" | "/taller/vehiculos" | "/vendedores";
		RouteParams(): {
			"/inventario/gestion/editar/[id]": { id: string };
			"/inventario/kardex/[id]": { id: string };
			"/taller/ordenes/editar/[id]": { id: string }
		};
		LayoutParams(): {
			"/": { id?: string };
			"/admin": Record<string, never>;
			"/admin/usuarios": Record<string, never>;
			"/cotizacion": Record<string, never>;
			"/cotizacion/historial": Record<string, never>;
			"/entidades": Record<string, never>;
			"/facturacion": Record<string, never>;
			"/facturacion/historial": Record<string, never>;
			"/facturacion/nueva": Record<string, never>;
			"/inventario": { id?: string };
			"/inventario/entradas": Record<string, never>;
			"/inventario/gestion": { id?: string };
			"/inventario/gestion/crear": Record<string, never>;
			"/inventario/gestion/editar": { id?: string };
			"/inventario/gestion/editar/[id]": { id: string };
			"/inventario/kardex": { id?: string };
			"/inventario/kardex/[id]": { id: string };
			"/inventario/salidas": Record<string, never>;
			"/login": Record<string, never>;
			"/reportes": Record<string, never>;
			"/reportes/cartera": Record<string, never>;
			"/reportes/inventario": Record<string, never>;
			"/reportes/ventas": Record<string, never>;
			"/sedes": Record<string, never>;
			"/taller": { id?: string };
			"/taller/marcas": Record<string, never>;
			"/taller/ordenes": { id?: string };
			"/taller/ordenes/editar": { id?: string };
			"/taller/ordenes/editar/[id]": { id: string };
			"/taller/ordenes/nueva": Record<string, never>;
			"/taller/tecnicos": Record<string, never>;
			"/taller/vehiculos": Record<string, never>;
			"/vendedores": Record<string, never>
		};
		Pathname(): "/" | "/admin" | "/admin/" | "/admin/usuarios" | "/admin/usuarios/" | "/cotizacion" | "/cotizacion/" | "/cotizacion/historial" | "/cotizacion/historial/" | "/entidades" | "/entidades/" | "/facturacion" | "/facturacion/" | "/facturacion/historial" | "/facturacion/historial/" | "/facturacion/nueva" | "/facturacion/nueva/" | "/inventario" | "/inventario/" | "/inventario/entradas" | "/inventario/entradas/" | "/inventario/gestion" | "/inventario/gestion/" | "/inventario/gestion/crear" | "/inventario/gestion/crear/" | "/inventario/gestion/editar" | "/inventario/gestion/editar/" | `/inventario/gestion/editar/${string}` & {} | `/inventario/gestion/editar/${string}/` & {} | "/inventario/kardex" | "/inventario/kardex/" | `/inventario/kardex/${string}` & {} | `/inventario/kardex/${string}/` & {} | "/inventario/salidas" | "/inventario/salidas/" | "/login" | "/login/" | "/reportes" | "/reportes/" | "/reportes/cartera" | "/reportes/cartera/" | "/reportes/inventario" | "/reportes/inventario/" | "/reportes/ventas" | "/reportes/ventas/" | "/sedes" | "/sedes/" | "/taller" | "/taller/" | "/taller/marcas" | "/taller/marcas/" | "/taller/ordenes" | "/taller/ordenes/" | "/taller/ordenes/editar" | "/taller/ordenes/editar/" | `/taller/ordenes/editar/${string}` & {} | `/taller/ordenes/editar/${string}/` & {} | "/taller/ordenes/nueva" | "/taller/ordenes/nueva/" | "/taller/tecnicos" | "/taller/tecnicos/" | "/taller/vehiculos" | "/taller/vehiculos/" | "/vendedores" | "/vendedores/";
		ResolvedPathname(): `${"" | `/${string}`}${ReturnType<AppTypes['Pathname']>}`;
		Asset(): "/logo_4ak.png" | "/robots.txt" | string & {};
	}
}