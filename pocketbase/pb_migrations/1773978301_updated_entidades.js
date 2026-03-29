/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // add field
  collection.fields.addAt(3, new Field({
    "hidden": false,
    "id": "select1882004807",
    "maxSelect": 1,
    "name": "tipo",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Cliente",
      "Proveedor",
      "Ambos"
    ]
  }))

  // add field
  collection.fields.addAt(4, new Field({
    "hidden": false,
    "id": "select4145108117",
    "maxSelect": 1,
    "name": "clase_identificacion",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Nit",
      "Cedula"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // remove field
  collection.fields.removeById("select1882004807")

  // remove field
  collection.fields.removeById("select4145108117")

  return app.save(collection)
})
