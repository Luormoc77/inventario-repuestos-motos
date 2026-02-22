/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // add field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "number971067359",
    "max": null,
    "min": null,
    "name": "costo_unitario",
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
  collection.fields.removeById("number971067359")

  return app.save(collection)
})
