/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // add field
  collection.fields.addAt(15, new Field({
    "hidden": false,
    "id": "number563470354",
    "max": null,
    "min": null,
    "name": "descuento_p",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  // add field
  collection.fields.addAt(16, new Field({
    "hidden": false,
    "id": "number3371582759",
    "max": null,
    "min": null,
    "name": "descuento_v",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // remove field
  collection.fields.removeById("number563470354")

  // remove field
  collection.fields.removeById("number3371582759")

  return app.save(collection)
})
