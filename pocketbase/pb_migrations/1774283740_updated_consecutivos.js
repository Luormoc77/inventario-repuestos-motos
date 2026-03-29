/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4269690083")

  // update field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "autodate1534285293",
    "name": "fecha_inicial_resolucion_dian",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // update field
  collection.fields.addAt(14, new Field({
    "hidden": false,
    "id": "autodate4154882903",
    "name": "fecha_final_resolucion_dian",
    "onCreate": true,
    "onUpdate": true,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4269690083")

  // update field
  collection.fields.addAt(13, new Field({
    "hidden": false,
    "id": "autodate1534285293",
    "name": "fecha_inicial_resolucion_dian",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  // update field
  collection.fields.addAt(14, new Field({
    "hidden": false,
    "id": "autodate4154882903",
    "name": "fecha_final_resolucion_dian",
    "onCreate": true,
    "onUpdate": false,
    "presentable": false,
    "system": false,
    "type": "autodate"
  }))

  return app.save(collection)
})
