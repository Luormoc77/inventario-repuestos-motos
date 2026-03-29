/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // add field
  collection.fields.addAt(5, new Field({
    "hidden": false,
    "id": "number1678781446",
    "max": null,
    "min": null,
    "name": "digito_verificacion",
    "onlyInt": false,
    "presentable": false,
    "required": false,
    "system": false,
    "type": "number"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_387691405")

  // remove field
  collection.fields.removeById("number1678781446")

  return app.save(collection)
})
