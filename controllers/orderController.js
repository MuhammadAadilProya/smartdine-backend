import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import { notifyNewOrder } from '../utils/whatsapp.js';

// @desc   Create new order (customer, no login needed)
// @route  POST /api/orders
export const createOrder = async (req, res) => {
  try {
    const { tableNumber, items } = req.body;

    // Client jo name/price bhejta hai uspe bharosa nahi karte —
    // asli values database se uthate hain
    const ids = items.map((i) => i.menuItem);
    const dbItems = await MenuItem.find({ _id: { $in: ids } });

    const orderItems = [];

    for (const line of items) {
      const dbItem = dbItems.find((d) => d._id.toString() === line.menuItem);

      if (!dbItem) {
        return res.status(400).json({ message: 'One of the items is no longer on the menu' });
      }
      if (!dbItem.available) {
        return res.status(400).json({ message: `${dbItem.name} is sold out` });
      }

      const requested = String(line.variantLabel ?? '').trim();
      const hasVariants = Array.isArray(dbItem.variants) && dbItem.variants.length > 0;

      let basePrice;
      let variantLabel = '';

      if (hasVariants) {
        // Variant wale item ka size batana lazmi hai, warna kitchen ko
        // pata nahi chalega kya banana hai
        if (!requested) {
          return res.status(400).json({ message: `Choose a size for ${dbItem.name}` });
        }

        const variant = dbItem.variants.find((v) => v.label === requested);
        if (!variant) {
          return res
            .status(400)
            .json({ message: `${requested} is no longer available for ${dbItem.name}` });
        }
        if (!variant.available) {
          return res.status(400).json({ message: `${dbItem.name} (${variant.label}) is sold out` });
        }

        // Price variant se — item se nahi. Warna customer Large mangwa kar
        // Regular ke paise de deta.
        basePrice = variant.price;
        variantLabel = variant.label;
      } else {
        basePrice = dbItem.price;
      }

      // Add-ons bhi database se. Client sirf labels bhejta hai; price
      // aur availability hum khud dekhte hain.
      const wantedAddons = Array.isArray(line.addonLabels) ? line.addonLabels : [];
      const orderAddons = [];
      const seen = new Set();

      for (const raw of wantedAddons) {
        const label = String(raw ?? '').trim();
        if (!label || seen.has(label)) continue; // ek hi add-on do dafa nahi
        seen.add(label);

        const addon = (dbItem.addons ?? []).find((a) => a.label === label);
        if (!addon) {
          return res
            .status(400)
            .json({ message: `${label} is no longer available for ${dbItem.name}` });
        }
        if (!addon.available) {
          return res.status(400).json({ message: `${addon.label} has run out` });
        }

        orderAddons.push({ label: addon.label, price: addon.price });
      }

      const addonsPrice = orderAddons.reduce((sum, a) => sum + a.price, 0);

      orderItems.push({
        menuItem: dbItem._id,
        name: dbItem.name,
        variantLabel,
        addons: orderAddons,
        // Ek unit ki poori keemat — size aur add-ons mila kar
        price: basePrice + addonsPrice,
        quantity: line.quantity,
      });
    }

    const totalPrice = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({ tableNumber, items: orderItems, totalPrice });

    // Customer ko jawab pehle. Order lag chuka hai — ab WhatsApp ka
    // intezaar nahi karwana.
    res.status(201).json(order);

    // Jaan boojh kar await nahi. Alert slow ho ya fail ho, customer ka
    // order iski wajah se nahi rukta. Yeh function khud apne errors
    // sambhalta hai, kabhi throw nahi karta.
    notifyNewOrder(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all orders (admin only — dashboard ke liye)
// @route  GET /api/orders
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }); // naye orders sabse upar
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get one order — customer apna order track kar sake
// @route  GET /api/orders/:id   (public; id guess karna mushkil hai)
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).select(
      'tableNumber items totalPrice status createdAt'
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update order status (admin only)
// @route  PUT /api/orders/:id
export const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    order.status = req.body.status;
    const updated = await order.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
