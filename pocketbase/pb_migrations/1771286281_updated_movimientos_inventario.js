/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // add field
  collection.fields.addAt(10, new Field({
    "hidden": false,
    "id": "select1423937929",
    "maxSelect": 1,
    "name": "tipo_documento",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Factura",
      "Remision"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // remove field
  collection.fields.removeById("select1423937929")

  return app.save(collection)
})
