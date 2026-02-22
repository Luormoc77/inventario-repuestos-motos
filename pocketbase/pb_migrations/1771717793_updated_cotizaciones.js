/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1163284648")

  // add field
  collection.fields.addAt(16, new Field({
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

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1163284648")

  // remove field
  collection.fields.removeById("number3668038502")

  return app.save(collection)
})
