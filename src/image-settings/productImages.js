// OPTIONAL: CUSTOM PRODUCT IMAGES (all products in one place)
// Add photos to public/images/ then fill the paths below.
// The first image is the product cover. The other 3 are gallery thumbnails.
// Leave any entry as "" to use the existing photo.
// Example: 5: ["/images/earrings-front.jpg", "/images/earrings-side.jpg", "", ""],

export const PRODUCT_IMAGES = {
  5: ["/images/updated-jewellery/jewellery-01.png", "", "", ""], // Pearl Drop Earrings
  6: ["/images/updated-jewellery/jewellery-02.png", "", "", ""], // Gold Necklace
  7: ["/images/updated-jewellery/jewellery-03.png", "", "", ""], // Diamond Line Ring
  11: ["/images/updated-jewellery/jewellery-04.png", "", "", ""], // Sculptural Cuff
  21: ["/images/updated-jewellery/jewellery-05.png", "", "", ""], // Gold Huggie Hoops
  22: ["/images/updated-jewellery/jewellery-06.png", "", "", ""], // Pearl Pendant Necklace
  23: ["/images/updated-jewellery/jewellery-07.png", "", "", ""], // Sculptural Gold Ring
  24: ["/images/updated-jewellery/jewellery-08.png", "", "", ""], // Crystal Drop Earrings
  25: ["/images/updated-jewellery/jewellery-09.png", "", "", ""], // Layered Chain Necklace
  26: ["/images/updated-jewellery/jewellery-10.png", "", "", ""], // Modern Cuff Bracelet
  27: ["/images/updated-jewellery/jewellery-11.png", "", "", ""], // Pearl Strand Bracelet
  32: ["/images/updated-jewellery/jewellery-12.png", "", "", ""], // Crystal Double Band Ring
  33: ["/images/updated-jewellery/jewellery-13.png", "", "", ""], // Clover Charm Necklace
  34: ["/images/updated-jewellery/jewellery-14.png", "", "", ""], // Crystal Flower Stud Earrings
  35: ["/images/updated-jewellery/jewellery-15.png", "", "", ""], // Solitaire Pendant Necklace
};

export function productImage(id, index, originalUrl) {
  return PRODUCT_IMAGES[id]?.[index] || originalUrl;
}

// Optional verified colour variants. Supply only actual inventory-backed colours.
// Example: 14: { colours: ['Ivory', 'Black'] }
export const PRODUCT_VARIANTS = {};
