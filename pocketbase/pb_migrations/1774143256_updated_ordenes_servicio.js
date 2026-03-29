/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_2480473404")

  // add field
  collection.fields.addAt(10, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_1997869878",
    "hidden": false,
    "id": "relation4175154496",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "nombre_tecnico",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_2480473404")

  // remove field
  collection.fields.removeById("relation4175154496")

  return app.save(collection)
})
