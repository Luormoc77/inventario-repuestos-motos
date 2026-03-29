/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1997869878")

  // update field
  collection.fields.addAt(4, new Field({
    "hidden": false,
    "id": "select643686883",
    "maxSelect": 1,
    "name": "estado_tecnico",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Activo",
      "Inactivo"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1997869878")

  // update field
  collection.fields.addAt(4, new Field({
    "hidden": false,
    "id": "select643686883",
    "maxSelect": 1,
    "name": "estado",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Activo",
      "Inactivo"
    ]
  }))

  return app.save(collection)
})
