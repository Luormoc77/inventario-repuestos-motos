/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1163284648")

  // remove field
  collection.fields.removeById("text320436846")

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1163284648")

  // add field
  collection.fields.addAt(11, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text320436846",
    "max": 0,
    "min": 0,
    "name": "codigo_producto",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
})
