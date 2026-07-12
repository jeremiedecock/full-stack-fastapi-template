import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import HttpException from '#exceptions/http_exception'
import Item from '#models/item'
import { pagination, pickProvided, uuidParam } from '#controllers/helpers'
import { itemCreateValidator, itemUpdateValidator } from '#validators/validators'

export default class ItemsController {
  /**
   * GET /items/
   * Retrieve items.
   */
  async readItems({ request, currentUser }: HttpContext) {
    const { skip, limit } = pagination(request)

    const countQuery = db.from(Item.table).count('* as total')
    const itemsQuery = Item.query()
      .orderBy('created_at', 'desc')
      // rowid keeps the ordering stable between rows created the same millisecond
      .orderByRaw('rowid desc')
      .offset(skip)
      .limit(limit)

    if (!currentUser.isSuperuser) {
      countQuery.where('owner_id', currentUser.id)
      itemsQuery.where('owner_id', currentUser.id)
    }

    const countRow = await countQuery.first()
    const items = await itemsQuery

    return { data: items.map((item) => item.toPublic()), count: Number(countRow.total) }
  }

  /**
   * GET /items/:id
   * Get item by ID.
   */
  async readItem({ params, currentUser }: HttpContext) {
    const id = uuidParam(params.id, 'id')
    const item = await Item.find(id)
    if (!item) {
      throw new HttpException(404, 'Item not found')
    }
    if (!currentUser.isSuperuser && item.ownerId !== currentUser.id) {
      throw new HttpException(403, 'Not enough permissions')
    }
    return item.toPublic()
  }

  /**
   * POST /items/
   * Create new item.
   */
  async createItem({ request, currentUser }: HttpContext) {
    const data = await itemCreateValidator.validate(request.all())
    const item = await Item.create({
      title: data.title,
      description: data.description ?? null,
      ownerId: currentUser.id,
    })
    return item.toPublic()
  }

  /**
   * PUT /items/:id
   * Update an item.
   */
  async updateItem({ params, request, currentUser }: HttpContext) {
    const id = uuidParam(params.id, 'id')
    const item = await Item.find(id)
    if (!item) {
      throw new HttpException(404, 'Item not found')
    }
    if (!currentUser.isSuperuser && item.ownerId !== currentUser.id) {
      throw new HttpException(403, 'Not enough permissions')
    }

    const data = await itemUpdateValidator.validate(request.all())
    const provided = pickProvided(request.all(), data, ['title', 'description'])
    if (Object.hasOwn(provided, 'title') && provided.title) item.title = provided.title
    if (Object.hasOwn(provided, 'description')) item.description = provided.description ?? null
    await item.save()
    return item.toPublic()
  }

  /**
   * DELETE /items/:id
   * Delete an item.
   */
  async deleteItem({ params, currentUser }: HttpContext) {
    const id = uuidParam(params.id, 'id')
    const item = await Item.find(id)
    if (!item) {
      throw new HttpException(404, 'Item not found')
    }
    if (!currentUser.isSuperuser && item.ownerId !== currentUser.id) {
      throw new HttpException(403, 'Not enough permissions')
    }
    await item.delete()
    return { message: 'Item deleted successfully' }
  }
}
