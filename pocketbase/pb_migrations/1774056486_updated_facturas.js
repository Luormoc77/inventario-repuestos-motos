/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // add field
  collection.fields.addAt(4, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_2604406982",
    "hidden": false,
    "id": "relation2543294510",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "vendedor",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(5, new Field({
    "cascadeDelete": false,
    "collectionId": "pbc_565577792",
    "hidden": false,
    "id": "relation714859217",
    "maxSelect": 1,
    "minSelect": 0,
    "name": "sede",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "relation"
  }))

  // add field
  collection.fields.addAt(6, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text349039931",
    "max": 0,
    "min": 0,
    "name": "forma_pago",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": true,
    "system": false,
    "type": "text"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_577094678")

  // remove field
  collection.fields.removeById("relation2543294510")

  // remove field
  collection.fields.removeById("relation714859217")

  // remove field
  collection.fields.removeById("text349039931")

  return app.save(collection)
})
