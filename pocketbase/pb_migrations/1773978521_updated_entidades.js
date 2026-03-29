/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // add field
  collection.fields.addAt(10, new Field({
    "hidden": false,
    "id": "select3336363614",
    "maxSelect": 1,
    "name": "regimen_tributario",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Comun",
      "Simplificado"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // remove field
  collection.fields.removeById("select3336363614")

  return app.save(collection)
})
