/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    "createRule": null,
    "deleteRule": null,
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text1423937929",
        "max": 0,
        "min": 0,
        "name": "tipo_documento",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text1622362062",
        "max": 0,
        "min": 0,
        "name": "prefijo_documento",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "number4144786109",
        "max": null,
        "min": null,
        "name": "consecutivo_inicial",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "number2032431159",
        "max": null,
        "min": null,
        "name": "consecutivo_actual",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "number1804685945",
        "max": null,
        "min": null,
        "name": "consecutivo_final",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "select240467767",
        "maxSelect": 1,
        "name": "rol",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "Admin",
          "Vendedor",
          "Bodega",
          "Consulta"
        ]
      },
      {
        "hidden": false,
        "id": "select2628378298",
        "maxSelect": 1,
        "name": "forma_consecutivo",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "Automatico",
          "Manual"
        ]
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text478587393",
        "max": 0,
        "min": 0,
        "name": "resolucion_dian",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "number2033308215",
        "max": null,
        "min": null,
        "name": "vigencia_resolucion_dian",
        "onlyInt": false,
        "presentable": false,
        "required": false,
        "system": false,
        "type": "number"
      },
      {
        "hidden": false,
        "id": "select1874866153",
        "maxSelect": 1,
        "name": "estado_consecutivo",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "select",
        "values": [
          "Activo",
          "Inactivo"
        ]
      },
      {
        "hidden": false,
        "id": "autodate2990389176",
        "name": "created",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate3332085495",
        "name": "updated",
        "onCreate": true,
        "onUpdate": true,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate1534285293",
        "name": "fecha_inicial_resolucion_dian",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate4154882903",
        "name": "fecha_final_resolucion_dian",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": false,
        "type": "autodate"
      }
    ],
    "id": "pbc_4269690083",
    "indexes": [],
    "listRule": null,
    "name": "consecutivos",
    "system": false,
    "type": "base",
    "updateRule": null,
    "viewRule": null
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4269690083");

  return app.delete(collection);
})
