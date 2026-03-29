/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3038731374")

  // add field
  collection.fields.addAt(3, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_387691405",
    "hidden": false,
    "id": "relation1183103994",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "identificacion_cliente",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text435763302",
    "max": 0,
    "min": 0,
    "name": "motivo",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_2604406982",
    "hidden": false,
    "id": "relation2543294510",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "vendedor",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(6, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text3365537321",
    "max": 0,
    "min": 0,
    "name": "direccion_envio",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(7, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_308246142",
    "hidden": false,
    "id": "relation2814051861",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "producto",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(8, new Field({
    "hidden": false,
    "id": "number1731346974",
    "max": null,
    "min": null,
    "name": "cantidad_facturada",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(9, new Field({
    "hidden": false,
    "id": "number2827187349",
    "max": null,
    "min": null,
    "name": "cantidad_devolver",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(10, new Field({
    "hidden": false,
    "id": "number1911348",
    "max": null,
    "min": null,
    "name": "valor_unitario",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(11, new Field({
    "hidden": false,
    "id": "number3668038502",
    "max": null,
    "min": null,
    "name": "porcentaje_iva",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(12, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_565577792",
    "hidden": false,
    "id": "relation714859217",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "sede",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "number1921772502",
    "max": null,
    "min": null,
    "name": "valor_total",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3038731374")

  // remove field
  collection.fields.removeById("relation1183103994")

  // remove field
  collection.fields.removeById("text435763302")

  // remove field
  collection.fields.removeById("relation2543294510")

  // remove field
  collection.fields.removeById("text3365537321")

  // remove field
  collection.fields.removeById("relation2814051861")

  // remove field
  collection.fields.removeById("number1731346974")

  // remove field
  collection.fields.removeById("number2827187349")

  // remove field
  collection.fields.removeById("number1911348")

  // remove field
  collection.fields.removeById("number3668038502")

  // remove field
  collection.fields.removeById("relation714859217")

  // remove field
  collection.fields.removeById("number1921772502")

  return app.save(collection)
})
