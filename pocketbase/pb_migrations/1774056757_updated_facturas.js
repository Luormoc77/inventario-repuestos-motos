/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // add field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "number730943480",
    "max": null,
    "min": null,
    "name": "numero_cotizacion_origen",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(14, new Field({
    "hidden": false,
    "id": "number3975567345",
    "max": null,
    "min": null,
    "name": "descuento_factura",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // remove field
  collection.fields.removeById("number730943480")

  // remove field
  collection.fields.removeById("number3975567345")

  return app.save(collection)
})
