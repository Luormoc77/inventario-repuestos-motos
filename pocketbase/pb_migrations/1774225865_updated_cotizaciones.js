/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1163284648")

  // add field
  collection.fields.addAt(8, new Field({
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

  // update field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "number3316683524",
    "max": null,
    "min": null,
    "name": "descuento_p",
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
  collection.fields.removeById("number3371582759")

  // update field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "number3316683524",
    "max": null,
    "min": null,
    "name": "descuento",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
})
