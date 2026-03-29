export { matchers } from './matchers.js';

export const nodes = [
	() => import('./nodes/0'),
	() => import('./nodes/1'),
	() => import('./nodes/2'),
	() => import('./nodes/3'),
	() => import('./nodes/4'),
	() => import('./nodes/5'),
	() => import('./nodes/6'),
	() => import('./nodes/7'),
	() => import('./nodes/8'),
	() => import('./nodes/9'),
	() => import('./nodes/10'),
	() => import('./nodes/11'),
	() => import('./nodes/12'),
	() => import('./nodes/13'),
	() => import('./nodes/14'),
	() => import('./nodes/15'),
	() => import('./nodes/16'),
	() => import('./nodes/17'),
	() => import('./nodes/18'),
	() => import('./nodes/19'),
	() => import('./nodes/20'),
	() => import('./nodes/21'),
	() => import('./nodes/22'),
	() => import('./nodes/23'),
	() => import('./nodes/24'),
	() => import('./nodes/25'),
	() => import('./nodes/26'),
	() => import('./nodes/27')
];

export const server_loads = [];

export const dictionary = {
		"/": [2],
		"/admin/usuarios": [3],
		"/cotizacion": [4],
		"/cotizacion/historial": [5],
		"/entidades": [6],
		"/facturacion/historial": [7],
		"/facturacion/nueva": [8],
		"/inventario/entradas": [9],
		"/inventario/gestion": [10],
		"/inventario/gestion/crear": [11],
		"/inventario/gestion/editar/[id]": [12],
		"/inventario/kardex": [13],
		"/inventario/kardex/[id]": [14],
		"/inventario/salidas": [15],
		"/login": [16],
		"/reportes/cartera": [17],
		"/reportes/inventario": [18],
		"/reportes/ventas": [19],
		"/sedes": [20],
		"/taller/marcas": [21],
		"/taller/ordenes": [22],
		"/taller/ordenes/editar/[id]": [23],
		"/taller/ordenes/nueva": [24],
		"/taller/tecnicos": [25],
		"/taller/vehiculos": [26],
		"/vendedores": [27]
	};

export const hooks = {
	handleError: (({ error }) => { console.error(error) }),
	
	reroute: (() => {}),
	transport: {}
};

export const decoders = Object.fromEntries(Object.entries(hooks.transport).map(([k, v]) => [k, v.decode]));

export const hash = false;

export const decode = (type, value) => decoders[type](value);

export { default as root } from '../root.js';