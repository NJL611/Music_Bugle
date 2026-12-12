import { type SchemaTypeDefinition } from 'sanity'

import post from './schemas/post'
import author from './schemas/author'
import category from './schemas/category'
import tag from './schemas/tag'
import blockContent from './schemas/blockContent'
import trendingPage from './schemas/trendingPage'
import popularPage from './schemas/popularPage'
import genre from './schemas/genre'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [post, author, category, tag, genre, blockContent, trendingPage, popularPage],
}
