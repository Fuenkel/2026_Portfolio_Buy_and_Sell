import { cartMutations } from "./cart.mutations.js";
import { cartQueries } from "./cart.queries.js";
import { restockService } from "./restock.service.js";

export const cartService = {
  getCart: cartQueries.getCart,
  listRestocks: cartQueries.listRestocks,
  addItemOrRequestRestock: cartMutations.addItemOrRequestRestock,
  updateItemQuantity: cartMutations.updateItemQuantity,
  removeItem: cartMutations.removeItem,
  cancelRestock: restockService.cancelRequest,
};
