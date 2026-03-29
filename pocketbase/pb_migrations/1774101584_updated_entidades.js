/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // update field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "number3253144191",
    "max": null,
    "min": null,
    "name": "telefono",
    "onlyInt": false,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "number"
  }))

  // update field
  collection.fields.addAt(8, new Field({
    "exceptDomains": null,
    "hidden": false,
    "id": "email2927253978",
    "name": "correo_electronico",
    "onlyDomains": null,
    "presentable": false,
    "required": true,
    "system": false,
    "type": "email"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // update field
  collection.fields.addAt(7, new Field({
    "hidden": false,
    "id": "number3253144191",
    "max": null,
    "min": null,
    "name": "telefono",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  // update field
  collection.fields.addAt(8, new Field({
    "exceptDomains": null,
    "hidden": false,
    "id": "email2927253978",
    "name": "correo_electronico",
    "onlyDomains": null,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "email"
  }))

  return app.save(collection)
})
