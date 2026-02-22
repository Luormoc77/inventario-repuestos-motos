/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // add field
  collection.fields.addAt(1, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_308246142",
    "hidden": false,
    "id": "relation2814051861",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "producto",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(2, new Field({
    "hidden": false,
    "id": "select1882004807",
    "maxSelect": 1,
    "name": "tipo",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "Entrada",
      "Salida"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1550850849")

  // remove field
  collection.fields.removeById("relation2814051861")

  // remove field
  collection.fields.removeById("select1882004807")

  return app.save(collection)
})
