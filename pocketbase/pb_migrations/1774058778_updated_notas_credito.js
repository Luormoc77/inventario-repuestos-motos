/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_3038731374")

  // add field
  collection.fields.addAt(1, new Field({
    "hidden": false,
    "id": "number2648723364",
    "max": null,
    "min": null,
    "name": "numero_nota",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_577094678",
    "hidden": false,
    "id": "relation688637859",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "factura_referencia",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "autodate27834329",
    "name": "fecha",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_3038731374")

  // remove field
  collection.fields.removeById("number2648723364")

  // remove field
  collection.fields.removeById("relation688637859")

  // remove field
  collection.fields.removeById("autodate27834329")

  return app.save(collection)
})
