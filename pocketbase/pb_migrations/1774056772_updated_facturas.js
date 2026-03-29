/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // update field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "number730943480",
    "max": null,
    "min": null,
    "name": "numero_cotizacion",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // update field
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

  return app.save(collection)
})
