/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // add field
  collection.fields.addAt(12, new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text3197200264",
    "max": 0,
    "min": 0,
    "name": "codigo_ica",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }))

  // add field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "bool381512686",
    "name": "gran_contribuyente",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(14, new Field({
    "hidden": false,
    "id": "bool4106696827",
    "name": "auto_retenedor",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(15, new Field({
    "hidden": false,
    "id": "bool3258014099",
    "name": "retener_siempre",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  // add field
  collection.fields.addAt(16, new Field({
    "hidden": false,
    "id": "bool3052808467",
    "name": "retiene_iva",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "bool"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // remove field
  collection.fields.removeById("text3197200264")

  // remove field
  collection.fields.removeById("bool381512686")

  // remove field
  collection.fields.removeById("bool4106696827")

  // remove field
  collection.fields.removeById("bool3258014099")

  // remove field
  collection.fields.removeById("bool3052808467")

  return app.save(collection)
})
