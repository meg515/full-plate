import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceArea, ResponsiveContainer
} from "recharts";
import {
  Footprints, Coffee, UtensilsCrossed, Check, Heart,
  ChevronLeft, ChevronRight, Scale, CalendarDays, ChevronDown, ShoppingBasket, Flame, Award
} from "lucide-react";

const MILESTONES = [3, 7, 14, 30, 60, 100];

/* ---------------------------------------------------------
   Tokens — warm, quiet, stationery-drawer palette
   paper #FAF5EC  card #FFFFFF  ink #4B443B  ink-soft #8C8272
   matcha #8FA482  sakura #E7B8B8  butter #E8C87E  line #EAE1D2
--------------------------------------------------------- */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const POOL_SIZE = 9; // 9 weeks ~ just over 2 months, so nothing repeats inside a 2-month span
const WEEKLY_BUDGET = 35;
const EPOCH = new Date(Date.UTC(2024, 0, 1));

const QUOTES = [
  "Small steps, kept daily, become a life.",
  "Nourish gently. Growth doesn't rush.",
  "Today only asks that you show up for yourself.",
  "Consistency is a quiet kind of courage.",
  "One meal, one step, one day at a time.",
  "Be as patient with yourself as morning is with the sun.",
  "What you tend to, grows.",
  "Rest is not the opposite of progress.",
  "Gentleness is still discipline.",
  "You don't have to be perfect, only present.",
  "A full plate is its own kind of kindness.",
  "Soft days still count.",
  "Begin again, as many times as it takes.",
  "Care, repeated, becomes a habit.",
];

/* ---------------------------------------------------------
   Recipes — exact ingredient amounts, sized for a 5-serving
   weekday batch. staple: true = pantry item, not counted or
   listed on the weekly buy list. est is an approximate HEB
   price in USD, only set on non-staple items.
--------------------------------------------------------- */

const BREAKFASTS = [
  {
    id: "b1", name: "Cocoa Almond Baked Oatmeal Cups",
    prep: "sunday",
    prepNote: "Bake Sunday, grab a cup each morning, no reheating needed.",
    ingredients: [
      { name: "rolled oats", qty: "3 cups", staple: true },
      { name: "milk", qty: "1 cup", staple: false, est: 2.5 },
      { name: "plain yogurt", qty: "1/2 cup", staple: false, est: 4.5 },
      { name: "cocoa powder", qty: "1/4 cup", staple: true },
      { name: "almond butter", qty: "1/3 cup", staple: true },
      { name: "chia seeds", qty: "2 tbsp", staple: true },
      { name: "brown sugar", qty: "1/4 cup", staple: true },
      { name: "baking powder", qty: "1 tsp", staple: true },
      { name: "cinnamon", qty: "1 tsp", staple: true },
      { name: "salt", qty: "1/4 tsp", staple: true },
    ],
    steps: [
      "Preheat oven to 350°F. Grease a 12-cup muffin tin.",
      "Whisk milk, yogurt, almond butter, and cocoa powder together in a bowl.",
      "Stir in oats, chia, brown sugar, baking powder, cinnamon, and salt until combined.",
      "Divide among muffin cups. Bake 18–20 minutes until set. Cool, then store in the fridge up to 5 days.",
    ],
  },
  {
    id: "b2", name: "Peanut Butter Chocolate Overnight Oats",
    prep: "night-before",
    prepNote: "Layer the jar before bed, grab it on your way out.",
    ingredients: [
      { name: "rolled oats", qty: "1/2 cup per jar", staple: true },
      { name: "milk", qty: "2/3 cup per jar", staple: false, est: 2.5 },
      { name: "plain yogurt", qty: "1/4 cup per jar", staple: false, est: 4.5 },
      { name: "peanut butter", qty: "1 tbsp per jar", staple: true },
      { name: "cocoa powder", qty: "1 tsp per jar", staple: true },
      { name: "chia seeds", qty: "1 tsp per jar", staple: true },
      { name: "maple syrup", qty: "1 tsp per jar", staple: true },
    ],
    steps: [
      "In each jar, whisk milk, yogurt, peanut butter, cocoa, and maple syrup.",
      "Stir in oats and chia seeds.",
      "Cover and refrigerate overnight, at least 6 hours. Stir before eating.",
    ],
  },
  {
    id: "b3", name: "Cinnamon Vanilla Overnight Oats",
    prep: "night-before",
    prepNote: "Layer the jar before bed, grab it on your way out.",
    ingredients: [
      { name: "rolled oats", qty: "1/2 cup per jar", staple: true },
      { name: "milk", qty: "2/3 cup per jar", staple: false, est: 2.5 },
      { name: "plain yogurt", qty: "1/4 cup per jar", staple: false, est: 4.5 },
      { name: "vanilla extract", qty: "1/2 tsp per jar", staple: true },
      { name: "cinnamon", qty: "1/2 tsp per jar", staple: true },
      { name: "brown sugar", qty: "1 tsp per jar", staple: true },
      { name: "chia seeds", qty: "1 tsp per jar", staple: true },
    ],
    steps: [
      "In each jar, whisk milk, yogurt, vanilla, cinnamon, and brown sugar.",
      "Stir in oats and chia seeds.",
      "Cover and refrigerate overnight, at least 6 hours.",
    ],
  },
  {
    id: "b4", name: "Honey Almond Yogurt Parfait",
    prep: "sunday",
    prepNote: "Portion 5 jars Sunday, layered so the granola stays crisp.",
    ingredients: [
      { name: "vanilla yogurt", qty: "2 1/2 cups (32 oz tub)", staple: false, est: 4.5 },
      { name: "granola", qty: "1 1/4 cups", staple: false, est: 4.0 },
      { name: "sliced almonds", qty: "1/3 cup", staple: false, est: 3.5 },
      { name: "honey", qty: "2 1/2 tbsp", staple: true },
      { name: "cinnamon", qty: "1/2 tsp", staple: true },
    ],
    steps: [
      "In each jar, add 1/2 cup yogurt, a drizzle of honey, and a pinch of cinnamon.",
      "Top with granola and sliced almonds, keeping granola on top so it stays crunchy.",
      "Seal and refrigerate. Eat within 5 days.",
    ],
  },
  {
    id: "b5", name: "Coconut Toffee Yogurt Parfait",
    prep: "sunday",
    prepNote: "Portion 5 jars Sunday, layered so the granola stays crisp.",
    ingredients: [
      { name: "vanilla yogurt", qty: "2 1/2 cups (32 oz tub)", staple: false, est: 4.5 },
      { name: "granola", qty: "1 1/4 cups", staple: false, est: 4.0 },
      { name: "toasted coconut flakes", qty: "1/3 cup", staple: false, est: 3.0 },
      { name: "toffee bits", qty: "1/4 cup", staple: false, est: 3.0 },
    ],
    steps: [
      "In each jar, add 1/2 cup yogurt.",
      "Top with granola, coconut flakes, and toffee bits.",
      "Seal and refrigerate. Eat within 5 days.",
    ],
  },
  {
    id: "b6", name: "Peanut Butter Cocoa Smoothie Pack",
    prep: "sunday",
    prepNote: "Bag the dry mix Sunday. Add milk and blend, about 90 seconds.",
    ingredients: [
      { name: "rolled oats", qty: "1/4 cup per bag", staple: true },
      { name: "cocoa powder", qty: "1 tbsp per bag", staple: true },
      { name: "peanut butter", qty: "1 tbsp per bag", staple: true },
      { name: "vanilla or chocolate protein powder", qty: "1 scoop per bag", staple: true },
      { name: "milk", qty: "1 cup per smoothie", staple: false, est: 2.5 },
      { name: "ice", qty: "1 cup per smoothie", staple: true },
    ],
    steps: [
      "Portion oats, cocoa, peanut butter, and protein powder into 5 freezer bags Sunday.",
      "Each morning, blend one bag's contents with milk and ice until smooth.",
    ],
  },
  {
    id: "b7", name: "Vanilla Chai Smoothie Pack",
    prep: "sunday",
    prepNote: "Bag the dry mix Sunday. Add milk and blend, about 90 seconds.",
    ingredients: [
      { name: "rolled oats", qty: "1/4 cup per bag", staple: true },
      { name: "vanilla protein powder", qty: "1 scoop per bag", staple: true },
      { name: "cinnamon", qty: "1/4 tsp per bag", staple: true },
      { name: "ground cardamom", qty: "pinch per bag", staple: true },
      { name: "ground ginger", qty: "pinch per bag", staple: true },
      { name: "honey", qty: "1 tsp per bag", staple: true },
      { name: "milk", qty: "1 cup per smoothie", staple: false, est: 2.5 },
      { name: "ice", qty: "1 cup per smoothie", staple: true },
    ],
    steps: [
      "Portion oats, protein powder, honey, and spices into 5 freezer bags Sunday.",
      "Each morning, blend one bag's contents with milk and ice until smooth.",
    ],
  },
  {
    id: "b8", name: "Maple Pecan Baked Oatmeal Cups",
    prep: "sunday",
    prepNote: "Bake Sunday, grab a cup each morning, no reheating needed.",
    ingredients: [
      { name: "rolled oats", qty: "3 cups", staple: true },
      { name: "milk", qty: "1 cup", staple: false, est: 2.5 },
      { name: "plain yogurt", qty: "1/2 cup", staple: false, est: 4.5 },
      { name: "chopped pecans", qty: "1/2 cup", staple: false, est: 5.0 },
      { name: "maple syrup", qty: "1/3 cup", staple: true },
      { name: "cinnamon", qty: "1 tsp", staple: true },
      { name: "baking powder", qty: "1 tsp", staple: true },
      { name: "salt", qty: "1/4 tsp", staple: true },
    ],
    steps: [
      "Preheat oven to 350°F. Grease a 12-cup muffin tin.",
      "Whisk milk, yogurt, and maple syrup together.",
      "Stir in oats, pecans, cinnamon, baking powder, and salt.",
      "Divide among muffin cups. Bake 18–20 minutes. Cool, then refrigerate up to 5 days.",
    ],
  },
  {
    id: "b9", name: "Vanilla Almond Ensure Shake",
    prep: "quick",
    prepNote: "Keep Ensure stocked in the fridge and a couple in your bag for work events.",
    ingredients: [
      { name: "Ensure, vanilla (6-pack)", qty: "1 bottle per shake", staple: false, est: 8.99 },
      { name: "almond butter", qty: "1 tbsp per shake", staple: true },
      { name: "cinnamon", qty: "pinch per shake", staple: true },
      { name: "ice", qty: "1/2 cup per shake", staple: true },
    ],
    steps: [
      "Blend one bottle of Ensure with almond butter, cinnamon, and ice until smooth.",
      "Or skip the blender and drink it cold straight from the fridge on rushed mornings.",
    ],
  },
];

const LUNCHES = [
  {
    id: "l1", name: "HEB Tamales with Salsa Verde",
    prep: "quick",
    prepNote: "Portion into freezer bags, 2 per bag, as soon as you're home from HEB.",
    ingredients: [
      { name: "HEB tamales (dozen, chicken or pork)", qty: "10 tamales", staple: false, est: 9.99 },
      { name: "salsa verde", qty: "1 jar", staple: false, est: 3.0 },
    ],
    steps: [
      "Freeze tamales in pairs in labeled freezer bags.",
      "Microwave from frozen, wrapped in a damp paper towel, 2–3 minutes.",
      "Serve with salsa verde for dipping.",
    ],
  },
  {
    id: "l2", name: "Cucumber Crab Cream Cheese Jars",
    prep: "night-before",
    prepNote: "Layer the night before so the cucumber stays crisp.",
    ingredients: [
      { name: "whipped cream cheese", qty: "1 tub (8 oz)", staple: false, est: 2.5 },
      { name: "imitation crab, chopped", qty: "1 package (8 oz)", staple: false, est: 4.5 },
      { name: "English cucumber, sliced", qty: "1 large", staple: false, est: 3.0 },
      { name: "green onion, sliced", qty: "2 stalks", staple: false, est: 1.0 },
      { name: "rice vinegar", qty: "1 tbsp", staple: true },
      { name: "everything bagel seasoning", qty: "to taste", staple: true },
    ],
    steps: [
      "Toss cucumber slices with rice vinegar, let sit 5 minutes, drain.",
      "Layer cream cheese, then crab, then cucumber in each jar.",
      "Top with green onion and everything bagel seasoning. Seal and refrigerate.",
    ],
  },
  {
    id: "l3", name: "Turkey Pesto Panini",
    prep: "quick",
    prepNote: "Pre-assemble Sunday, press it fresh at your desk when hungry.",
    ingredients: [
      { name: "sliced deli turkey", qty: "10 oz", staple: false, est: 6.99 },
      { name: "provolone cheese", qty: "8 oz", staple: false, est: 4.0 },
      { name: "basil pesto", qty: "1 jar", staple: false, est: 4.5 },
      { name: "sourdough bread", qty: "1 loaf, 10 slices", staple: false, est: 4.5 },
      { name: "butter, softened", qty: "for pressing", staple: true },
    ],
    steps: [
      "Spread pesto on one side of each bread slice.",
      "Layer turkey and provolone between two slices, pesto-side in.",
      "Butter the outside lightly. Press on the panini maker 3–4 minutes until golden.",
    ],
  },
  {
    id: "l4", name: "Roasted Pepper Mozzarella Panini",
    prep: "quick",
    prepNote: "Pre-assemble Sunday, press it fresh at your desk when hungry.",
    ingredients: [
      { name: "fresh mozzarella", qty: "8 oz", staple: false, est: 4.0 },
      { name: "roasted red peppers, sliced", qty: "1 jar", staple: false, est: 3.0 },
      { name: "basil pesto", qty: "1 jar", staple: false, est: 4.5 },
      { name: "ciabatta rolls", qty: "5 rolls", staple: false, est: 3.5 },
      { name: "balsamic glaze", qty: "for drizzling", staple: true },
    ],
    steps: [
      "Split ciabatta rolls and spread pesto on the inside of each half.",
      "Layer mozzarella and roasted red peppers, drizzle with balsamic glaze.",
      "Press on the panini maker 3–4 minutes until the cheese melts.",
    ],
  },
  {
    id: "l5", name: "Ham & Swiss Dijon Panini",
    prep: "quick",
    prepNote: "Pre-assemble Sunday, press it fresh at your desk when hungry.",
    ingredients: [
      { name: "sliced deli ham", qty: "10 oz", staple: false, est: 6.99 },
      { name: "swiss cheese", qty: "8 oz", staple: false, est: 4.0 },
      { name: "sourdough bread", qty: "1 loaf, 10 slices", staple: false, est: 4.5 },
      { name: "dijon mustard", qty: "for spreading", staple: true },
      { name: "butter, softened", qty: "for pressing", staple: true },
    ],
    steps: [
      "Spread dijon on one side of each bread slice.",
      "Layer ham and swiss between two slices, dijon-side in.",
      "Butter the outside lightly. Press on the panini maker 3–4 minutes until golden.",
    ],
  },
  {
    id: "l6", name: "Chicken & Wild Rice Soup",
    prep: "sunday",
    prepNote: "One big pot Sunday, portioned into thermoses for grab-and-go.",
    ingredients: [
      { name: "rotisserie chicken, shredded", qty: "1 whole", staple: false, est: 7.99 },
      { name: "wild rice blend", qty: "1 cup dry", staple: false, est: 3.5 },
      { name: "carrots, diced", qty: "2 cups", staple: false, est: 1.5 },
      { name: "celery, diced", qty: "1 cup", staple: false, est: 2.0 },
      { name: "onion, diced", qty: "1 medium", staple: false, est: 0.8 },
      { name: "heavy cream", qty: "1/2 cup", staple: false, est: 3.0 },
      { name: "chicken broth", qty: "6 cups", staple: false, est: 2.5 },
      { name: "dried thyme", qty: "1 tsp", staple: true },
      { name: "butter", qty: "2 tbsp", staple: true },
    ],
    steps: [
      "Sauté onion, carrot, and celery in butter until soft, about 6 minutes.",
      "Add broth, rice, and thyme. Simmer 25 minutes until rice is tender.",
      "Stir in chicken and cream, simmer 5 more minutes. Portion into thermoses.",
    ],
  },
  {
    id: "l7", name: "Cumin Garlic Lentil Soup",
    prep: "sunday",
    prepNote: "One big pot Sunday, portioned into thermoses for grab-and-go.",
    ingredients: [
      { name: "green or brown lentils, dry", qty: "1 1/2 cups", staple: false, est: 2.5 },
      { name: "carrots, diced", qty: "2 cups", staple: false, est: 1.5 },
      { name: "celery, diced", qty: "1 cup", staple: false, est: 2.0 },
      { name: "onion, diced", qty: "1 medium", staple: false, est: 0.8 },
      { name: "vegetable broth", qty: "6 cups", staple: false, est: 2.5 },
      { name: "ground cumin", qty: "1 1/2 tsp", staple: true },
      { name: "garlic powder", qty: "1 tsp", staple: true },
      { name: "bay leaf", qty: "1", staple: true },
      { name: "olive oil", qty: "2 tbsp", staple: true },
    ],
    steps: [
      "Sauté onion, carrot, and celery in olive oil until soft, about 6 minutes.",
      "Add lentils, broth, cumin, garlic powder, and bay leaf.",
      "Simmer 25–30 minutes until lentils are tender. Remove bay leaf before portioning.",
    ],
  },
  {
    id: "l8", name: "Potato Leek Soup",
    prep: "sunday",
    prepNote: "One big pot Sunday, portioned into thermoses for grab-and-go.",
    ingredients: [
      { name: "russet potatoes, peeled and cubed", qty: "2 lb", staple: false, est: 4.0 },
      { name: "leeks, sliced (white/light green only)", qty: "2 large", staple: false, est: 3.0 },
      { name: "vegetable broth", qty: "5 cups", staple: false, est: 2.5 },
      { name: "heavy cream", qty: "1/2 cup", staple: false, est: 3.0 },
      { name: "butter", qty: "3 tbsp", staple: true },
      { name: "dried thyme", qty: "1/2 tsp", staple: true },
    ],
    steps: [
      "Rinse sliced leeks well. Sauté in butter until soft, about 5 minutes.",
      "Add potatoes, broth, and thyme. Simmer 20 minutes until potatoes are fork-tender.",
      "Blend partially or fully for desired texture, stir in cream, and portion into thermoses.",
    ],
  },
  {
    id: "l9", name: "Hummus Veggie Wrap",
    prep: "night-before",
    prepNote: "Roll it the night before, wrapped tight in parchment so it holds together.",
    ingredients: [
      { name: "hummus", qty: "1 tub (10 oz)", staple: false, est: 3.5 },
      { name: "spinach", qty: "1 bag (5 oz)", staple: false, est: 3.0 },
      { name: "shredded carrot", qty: "1 bag (10 oz)", staple: false, est: 2.0 },
      { name: "feta cheese, crumbled", qty: "4 oz", staple: false, est: 3.5 },
      { name: "flour tortillas, large", qty: "5", staple: false, est: 3.0 },
      { name: "cucumber, thinly sliced", qty: "1", staple: false, est: 1.5 },
    ],
    steps: [
      "Spread hummus over each tortilla.",
      "Layer spinach, shredded carrot, cucumber, and feta down the center.",
      "Roll tightly, wrap in parchment, and refrigerate seam-side down.",
    ],
  },
];

const SNACKS = [
  {
    id: "s1", name: "Dark Chocolate Almond Trail Mix",
    prep: "sunday",
    prepNote: "Mix once Sunday, portion into small bags for the week.",
    ingredients: [
      { name: "dark chocolate chips", qty: "1/2 cup", staple: false, est: 3.5 },
      { name: "pretzels", qty: "1 cup", staple: false, est: 2.5 },
      { name: "pepitas (pumpkin seeds)", qty: "1/2 cup", staple: false, est: 4.0 },
      { name: "almonds", qty: "1/2 cup", staple: true },
    ],
    steps: ["Combine all ingredients in a bowl.", "Portion into 5 small bags or containers."],
  },
  {
    id: "s2", name: "Hummus & Veggie Cups",
    prep: "sunday",
    prepNote: "Portion into small containers Sunday, grab one on your way out.",
    ingredients: [
      { name: "hummus", qty: "1 tub (10 oz)", staple: false, est: 3.5 },
      { name: "baby carrots", qty: "1 bag", staple: false, est: 2.0 },
      { name: "bell pepper, sliced", qty: "1", staple: false, est: 1.0 },
    ],
    steps: ["Spoon 2 tbsp hummus into each container.", "Add carrots and pepper slices alongside. Seal and refrigerate."],
  },
  {
    id: "s3", name: "Cheese & Cracker Packs",
    prep: "sunday",
    prepNote: "Portion into small bags Sunday for grab-and-go.",
    ingredients: [
      { name: "sliced cheddar", qty: "1 package", staple: false, est: 4.0 },
      { name: "whole grain crackers", qty: "1 box", staple: false, est: 3.5 },
    ],
    steps: ["Portion cheese and crackers into 5 small bags or containers."],
  },
  {
    id: "s4", name: "Cocoa Swirl Yogurt Bark",
    prep: "sunday",
    prepNote: "Freeze Sunday night, break into pieces once solid.",
    ingredients: [
      { name: "Greek yogurt", qty: "2 cups", staple: false, est: 5.0 },
      { name: "honey", qty: "2 tbsp", staple: true },
      { name: "cocoa powder", qty: "1 tbsp", staple: true },
    ],
    steps: [
      "Mix yogurt with honey and spread onto a parchment-lined tray.",
      "Swirl cocoa powder through with a knife. Freeze at least 3 hours.",
      "Break into pieces and store in a freezer bag.",
    ],
  },
  {
    id: "s5", name: "Peanut Butter Energy Bites",
    prep: "sunday",
    prepNote: "Roll Sunday, keep chilled in a container all week.",
    ingredients: [
      { name: "rolled oats", qty: "1 cup", staple: true },
      { name: "peanut butter", qty: "1/2 cup", staple: true },
      { name: "honey", qty: "1/3 cup", staple: true },
      { name: "chia seeds", qty: "1 tbsp", staple: true },
      { name: "mini chocolate chips", qty: "1/3 cup", staple: false, est: 3.0 },
    ],
    steps: [
      "Mix all ingredients in a bowl until combined.",
      "Roll into 15–20 bites. Chill at least 30 minutes before eating.",
    ],
  },
  {
    id: "s6", name: "Sea Salt Paprika Roasted Chickpeas",
    prep: "sunday",
    prepNote: "Roast Sunday, keep in a sealed container all week.",
    ingredients: [
      { name: "canned chickpeas", qty: "2 cans, drained", staple: false, est: 2.0 },
      { name: "olive oil", qty: "2 tbsp", staple: true },
      { name: "smoked paprika", qty: "1 tsp", staple: true },
      { name: "salt", qty: "1/2 tsp", staple: true },
    ],
    steps: [
      "Preheat oven to 400°F. Pat chickpeas very dry.",
      "Toss with olive oil, paprika, and salt.",
      "Roast 25–30 minutes, shaking the pan halfway, until crisp.",
    ],
  },
  {
    id: "s7", name: "Cottage Cheese Everything Bagel Cups",
    prep: "sunday",
    prepNote: "Portion into small containers Sunday.",
    ingredients: [
      { name: "cottage cheese", qty: "1 tub (16 oz)", staple: false, est: 3.5 },
      { name: "cucumber, sliced", qty: "1", staple: false, est: 1.5 },
      { name: "everything bagel seasoning", qty: "to taste", staple: true },
    ],
    steps: ["Portion cottage cheese into 5 containers.", "Top with everything bagel seasoning, pack cucumber slices alongside."],
  },
  {
    id: "s8", name: "PB & Cinnamon Rice Cake Packs",
    prep: "sunday",
    prepNote: "Pack Sunday so they're ready to grab.",
    ingredients: [
      { name: "rice cakes", qty: "1 package", staple: false, est: 3.0 },
      { name: "peanut butter", qty: "5 tbsp", staple: true },
      { name: "cinnamon", qty: "to taste", staple: true },
    ],
    steps: ["Spread peanut butter on rice cakes just before eating, or pack peanut butter separately to keep them crisp.", "Sprinkle with cinnamon."],
  },
  {
    id: "s9", name: "Parmesan Herb Popcorn",
    prep: "sunday",
    prepNote: "Pop and season Sunday, store in a sealed bag.",
    ingredients: [
      { name: "microwave popcorn", qty: "1 box (3 bags)", staple: false, est: 3.5 },
      { name: "parmesan cheese, grated", qty: "1/3 cup", staple: false, est: 4.0 },
      { name: "italian seasoning", qty: "1 tsp", staple: true },
      { name: "butter, melted", qty: "2 tbsp", staple: true },
    ],
    steps: [
      "Pop all 3 bags according to package directions.",
      "Toss warm popcorn with melted butter, parmesan, and italian seasoning.",
      "Store in a sealed bag once fully cool.",
    ],
  },
];

function dayOfYear(d) {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d - start) / 86400000);
}

function effectiveWeekAnchor(d) {
  const day = d.getDay();
  const shifted = new Date(d);
  if (day === 5 || day === 6 || day === 0) {
    const addDays = day === 5 ? 3 : day === 6 ? 2 : 1;
    shifted.setDate(shifted.getDate() + addDays);
  }
  return shifted;
}

function dateKey(d) {
  return d.toISOString().slice(0, 10);
}

function daysBetweenKeys(aKey, bKey) {
  const a = new Date(aKey + "T00:00:00Z").getTime();
  const b = new Date(bKey + "T00:00:00Z").getTime();
  return Math.round((b - a) / 86400000);
}

function weekIndexFor(anchorDate) {
  const diffDays = Math.floor((anchorDate.getTime() - EPOCH.getTime()) / 86400000);
  const raw = Math.floor(diffDays / 7);
  return ((raw % POOL_SIZE) + POOL_SIZE) % POOL_SIZE;
}

function weekPlanFor(idx) {
  return { breakfast: BREAKFASTS[idx], lunch: LUNCHES[idx], snack: SNACKS[idx] };
}

function shoppingListFor(idx) {
  const { breakfast, lunch, snack } = weekPlanFor(idx);
  const groups = [
    { label: "Breakfast", recipe: breakfast },
    { label: "Lunch", recipe: lunch },
    { label: "Snack", recipe: snack },
  ].map((g) => ({
    label: g.label,
    recipeName: g.recipe.name,
    buy: g.recipe.ingredients.filter((i) => !i.staple),
    staples: g.recipe.ingredients.filter((i) => i.staple).map((i) => i.name),
  }));
  const total = groups.reduce((sum, g) => sum + g.buy.reduce((s, i) => s + (i.est || 0), 0), 0);
  const staples = Array.from(new Set(groups.flatMap((g) => g.staples)));
  return { groups, total, staples };
}

/* ---------- tiny line-art doodles ---------- */

const Sprout = ({ size = 20, color = "#8FA482" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 21V11" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    <path d="M12 12C12 8 9 6 5 6C5 10 8 12.5 12 12Z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M12 9C12 5.5 14.5 4 18 4C18 7.5 15.5 9.5 12 9Z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
  </svg>
);

const Onigiri = ({ size = 20, color = "#4B443B" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3L20 18H4L12 3Z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M4 15H20" stroke={color} strokeWidth="1.4" />
  </svg>
);

const MoonPhase = ({ size = 18, color = "#E8C87E" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3C7 3 3 7 3 12C3 17 7 21 12 21C9 18.5 9 5.5 12 3Z" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

function App() {
  const [tab, setTab] = useState("today");
  const [today] = useState(() => new Date());
  const [todayKey] = useState(() => dateKey(new Date()));
  const [log, setLog] = useState({ steps: "", pilates: false, breakfast: false, lunch: false });
  const [weightEntries, setWeightEntries] = useState([]);
  const [weighDay, setWeighDay] = useState("Sunday");
  const [weightInput, setWeightInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const [showStaples, setShowStaples] = useState(false);
  const [streak, setStreak] = useState({ count: 0, longest: 0, lastDate: null });
  const [streakLoaded, setStreakLoaded] = useState(false);
  const [justEarned, setJustEarned] = useState(null);

  const quote = useMemo(() => QUOTES[dayOfYear(today) % QUOTES.length], [today]);

  const anchor = useMemo(() => {
    const a = effectiveWeekAnchor(today);
    a.setDate(a.getDate() + weekOffset * 7);
    return a;
  }, [today, weekOffset]);

  const weekIdx = useMemo(() => weekIndexFor(anchor), [anchor]);
  const plan = useMemo(() => weekPlanFor(weekIdx), [weekIdx]);
  const shopping = useMemo(() => shoppingListFor(weekIdx), [weekIdx]);

  useEffect(() => {
    (async () => {
      try {
        const dayRes = await window.storage.get(`daily-log:${todayKey}`).catch(() => null);
        if (dayRes?.value) setLog(JSON.parse(dayRes.value));
      } catch (e) {}
      try {
        const wRes = await window.storage.get("weight-entries").catch(() => null);
        if (wRes?.value) setWeightEntries(JSON.parse(wRes.value));
      } catch (e) {}
      try {
        const sRes = await window.storage.get("settings").catch(() => null);
        if (sRes?.value) {
          const s = JSON.parse(sRes.value);
          if (s.weighDay) setWeighDay(s.weighDay);
        }
      } catch (e) {}
      try {
        const fRes = await window.storage.get("favorites").catch(() => null);
        if (fRes?.value) setFavorites(JSON.parse(fRes.value));
      } catch (e) {}
      try {
        const strRes = await window.storage.get("streak-data").catch(() => null);
        let s = strRes?.value ? JSON.parse(strRes.value) : { count: 0, longest: 0, lastDate: null };
        if (s.lastDate && s.lastDate !== todayKey) {
          const gap = daysBetweenKeys(s.lastDate, todayKey);
          if (gap > 1) s = { ...s, count: 0 };
        }
        setStreak(s);
      } catch (e) {}
      setStreakLoaded(true);
    })();
  }, [todayKey]);

  useEffect(() => {
    if (!streakLoaded) return;
    const goalMet = log.breakfast && log.lunch;
    (async () => {
      let next = streak;
      if (goalMet && streak.lastDate !== todayKey) {
        const newCount = streak.count + 1;
        next = { count: newCount, longest: Math.max(newCount, streak.longest), lastDate: todayKey };
        const hit = MILESTONES.find((m) => m === newCount);
        if (hit) setJustEarned(hit);
      } else if (!goalMet && streak.lastDate === todayKey) {
        const newCount = Math.max(0, streak.count - 1);
        next = { ...streak, count: newCount, lastDate: null };
      } else {
        return;
      }
      setStreak(next);
      try {
        await window.storage.set("streak-data", JSON.stringify(next));
      } catch (e) {}
    })();
  }, [log.breakfast, log.lunch, streakLoaded]);

  const persistLog = useCallback(async (next) => {
    setLog(next);
    try {
      await window.storage.set(`daily-log:${todayKey}`, JSON.stringify(next));
    } catch (e) {}
  }, [todayKey]);

  const toggleField = (field) => persistLog({ ...log, [field]: !log[field] });
  const setSteps = (val) => persistLog({ ...log, steps: val });

  const saveWeighDay = async (day) => {
    setWeighDay(day);
    try {
      await window.storage.set("settings", JSON.stringify({ weighDay: day }));
    } catch (e) {}
  };

  const addWeight = async () => {
    const val = parseFloat(weightInput);
    if (!val || val <= 0) return;
    setSaving(true);
    const entry = { date: todayKey, weight: val };
    const next = [...weightEntries.filter((e) => e.date !== todayKey), entry].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    setWeightEntries(next);
    try {
      await window.storage.set("weight-entries", JSON.stringify(next));
    } catch (e) {}
    setWeightInput("");
    setSaving(false);
  };

  const toggleFavorite = async (id) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    try {
      await window.storage.set("favorites", JSON.stringify(next));
    } catch (e) {}
  };

  const chartData = weightEntries.map((e) => ({
    ...e,
    label: new Date(e.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  const weekLabel =
    weekOffset === 0 ? "This week" : weekOffset > 0 ? `${weekOffset} week${weekOffset > 1 ? "s" : ""} ahead` : `${-weekOffset} week${weekOffset < -1 ? "s" : ""} ago`;

  const isWeighDay = DAYS[today.getDay()] === weighDay;
  const allRecipes = [...BREAKFASTS, ...LUNCHES, ...SNACKS];
  const favoriteRecipes = allRecipes.filter((r) => favorites.includes(r.id));

  return (
    <div style={styles.page}>
      <style>{globalCss}</style>
      <div style={styles.wrap}>
        <header style={styles.header}>
          <p style={styles.eyebrow}>
            {today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 style={styles.title}>full plate</h1>
        </header>

        <div style={styles.quoteCard}>
          <MoonPhase />
          <p style={styles.quoteText}>{quote}</p>
        </div>

        <nav style={styles.tabs}>
          {[
            { id: "today", label: "Today" },
            { id: "plan", label: "Week" },
            { id: "shop", label: "Shop" },
            { id: "progress", label: "Progress" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{ ...styles.tabBtn, ...(tab === t.id ? styles.tabBtnActive : {}) }}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "today" && (
          <div style={styles.section}>
            <div style={styles.streakCard}>
              <div style={styles.streakLeft}>
                <Flame size={22} color="#E8C87E" strokeWidth={1.6} />
                <div>
                  <p style={styles.streakCount}>{streak.count} day{streak.count === 1 ? "" : "s"}</p>
                  <p style={styles.streakSub}>Breakfast + lunch, back to back · best {streak.longest}</p>
                </div>
              </div>
            </div>

            {justEarned && (
              <div style={styles.earnedBanner}>
                <Award size={16} color="#8FA482" strokeWidth={1.6} />
                <span>New badge, {justEarned}-day streak. Nicely done.</span>
                <button onClick={() => setJustEarned(null)} style={styles.earnedClose}>✕</button>
              </div>
            )}

            <div style={styles.badgeRow}>
              {MILESTONES.map((m) => {
                const earned = streak.longest >= m;
                return (
                  <div key={m} style={{ ...styles.badge, ...(earned ? styles.badgeEarned : {}) }}>
                    <Award size={13} color={earned ? "#8FA482" : "#D8CFBB"} strokeWidth={1.7} />
                    <span style={{ ...styles.badgeLabel, color: earned ? "#4B443B" : "#C7BFA8" }}>{m}</span>
                  </div>
                );
              })}
            </div>

            <RowToggle
              icon={<Coffee size={18} color="#8FA482" strokeWidth={1.6} />}
              label="Ate breakfast"
              active={log.breakfast}
              onClick={() => toggleField("breakfast")}
            />
            <RowToggle
              icon={<UtensilsCrossed size={18} color="#8FA482" strokeWidth={1.6} />}
              label="Ate lunch"
              active={log.lunch}
              onClick={() => toggleField("lunch")}
            />
            <RowToggle
              icon={<Sprout size={18} color="#8FA482" />}
              label="Pilates / other movement today"
              active={log.pilates}
              onClick={() => toggleField("pilates")}
            />

            <div style={styles.stepsRow}>
              <span style={styles.toggleLeft}>
                <Footprints size={18} color="#8FA482" strokeWidth={1.6} />
                <span style={styles.rowLabel}>Steps today</span>
              </span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={log.steps}
                onChange={(e) => setSteps(e.target.value)}
                style={styles.stepsInput}
              />
            </div>

            <p style={styles.hint}>Everything here saves the moment you tap it.</p>
          </div>
        )}

        {tab === "plan" && (
          <div style={styles.section}>
            <div style={styles.weekNav}>
              <button onClick={() => setWeekOffset((w) => w - 1)} style={styles.weekNavBtn} aria-label="Previous week">
                <ChevronLeft size={16} color="#8C8272" />
              </button>
              <span style={styles.weekNavLabel}>
                <CalendarDays size={13} color="#E8C87E" style={{ marginRight: 5 }} />
                {weekLabel}
              </span>
              <button onClick={() => setWeekOffset((w) => w + 1)} style={styles.weekNavBtn} aria-label="Next week">
                <ChevronRight size={16} color="#8C8272" />
              </button>
            </div>

            <p style={styles.hint}>Same breakfast, lunch, and snack all week. Nothing repeats for at least 2 months.</p>

            <RecipeCard label="Breakfast" recipe={plan.breakfast} favorites={favorites} onToggleFavorite={toggleFavorite} />
            <RecipeCard label="Lunch" recipe={plan.lunch} favorites={favorites} onToggleFavorite={toggleFavorite} />
            <RecipeCard label="Snack" recipe={plan.snack} favorites={favorites} onToggleFavorite={toggleFavorite} />

            {favoriteRecipes.length > 0 && (
              <div style={styles.favBox}>
                <p style={styles.upcomingHeading}>
                  <Heart size={13} color="#E7B8B8" fill="#E7B8B8" style={{ marginRight: 5, verticalAlign: -2 }} />
                  Your favorites
                </p>
                <p style={styles.favList}>{favoriteRecipes.map((r) => r.name).join(" · ")}</p>
              </div>
            )}
          </div>
        )}

        {tab === "shop" && (
          <div style={styles.section}>
            <div style={styles.weekNav}>
              <button onClick={() => setWeekOffset((w) => w - 1)} style={styles.weekNavBtn} aria-label="Previous week">
                <ChevronLeft size={16} color="#8C8272" />
              </button>
              <span style={styles.weekNavLabel}>
                <CalendarDays size={13} color="#E8C87E" style={{ marginRight: 5 }} />
                {weekLabel}
              </span>
              <button onClick={() => setWeekOffset((w) => w + 1)} style={styles.weekNavBtn} aria-label="Next week">
                <ChevronRight size={16} color="#8C8272" />
              </button>
            </div>

            <div style={styles.budgetCard}>
              <ShoppingBasket size={18} color="#8FA482" strokeWidth={1.6} />
              <div>
                <p style={styles.budgetTotal}>${shopping.total.toFixed(2)} est.</p>
                <p style={styles.budgetSub}>HEB, 77008 · budget target ${WEEKLY_BUDGET}</p>
              </div>
            </div>

            {shopping.groups.map((g) => (
              <div key={g.label} style={styles.shopGroup}>
                <p style={styles.shopGroupLabel}>{g.label} — {g.recipeName}</p>
                {g.buy.length === 0 ? (
                  <p style={styles.shopEmpty}>Nothing new to buy, it's all pantry staples.</p>
                ) : (
                  <ul style={styles.shopList}>
                    {g.buy.map((i) => (
                      <li key={i.name} style={styles.shopItem}>
                        <span>{i.name}, {i.qty}</span>
                        <span style={styles.shopPrice}>${i.est.toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <button onClick={() => setShowStaples((s) => !s)} style={styles.staplesToggle}>
              <span>Already in your kitchen ({shopping.staples.length})</span>
              <ChevronDown size={15} color="#8C8272" style={{ transform: showStaples ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
            </button>
            {showStaples && (
              <p style={styles.staplesList}>{shopping.staples.join(" · ")}</p>
            )}

            <p style={styles.hint}>Prices are estimates and can vary by store and season.</p>
          </div>
        )}

        {tab === "progress" && (
          <div style={styles.section}>
            <div style={styles.weighSettingRow}>
              <span style={styles.rowLabel}>Weigh-in day</span>
              <select value={weighDay} onChange={(e) => saveWeighDay(e.target.value)} style={styles.select}>
                {DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={styles.weighInBox}>
              <Scale size={18} color="#8FA482" strokeWidth={1.6} />
              <input
                type="number"
                inputMode="decimal"
                placeholder="Weight (lbs)"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                style={styles.weightInput}
              />
              <button onClick={addWeight} disabled={saving} style={styles.logBtn}>
                Log
              </button>
            </div>
            {!isWeighDay && <p style={styles.hint}>Your weigh-in day is {weighDay}, but log anytime it feels right.</p>}

            <div style={styles.chartBox}>
              {chartData.length === 0 ? (
                <p style={styles.hint}>Log your first weight to start seeing your trend here.</p>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#EFE7D8" strokeDasharray="3 4" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#B0A791", fontSize: 10.5 }} axisLine={{ stroke: "#EAE1D2" }} tickLine={false} />
                    <YAxis domain={[95, 150]} tick={{ fill: "#B0A791", fontSize: 10.5 }} axisLine={false} tickLine={false} width={32} />
                    <ReferenceArea y1={108} y2={145} fill="#8FA482" fillOpacity={0.1} />
                    <ReferenceArea y1={112} y2={115} fill="#E8C87E" fillOpacity={0.22} />
                    <Tooltip
                      contentStyle={{ background: "#FFFFFF", border: "1px solid #EAE1D2", borderRadius: 10, fontSize: 12 }}
                      labelStyle={{ color: "#4B443B", fontWeight: 600 }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="#E7B8B8" strokeWidth={2.5} dot={{ r: 3.5, fill: "#E7B8B8", strokeWidth: 0 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={styles.legendBox}>
              <div style={styles.legendRow}>
                <span style={{ ...styles.legendSwatch, background: "#8FA482", opacity: 0.6 }} />
                <span style={styles.legendText}>General healthy range for 5'4" — 108–145 lbs</span>
              </div>
              <div style={styles.legendRow}>
                <span style={{ ...styles.legendSwatch, background: "#E8C87E" }} />
                <span style={styles.legendText}>Your usual range — 112–115 lbs</span>
              </div>
              <p style={styles.legendNote}>For reference only, not a target. Your care team knows what's right for you.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function RowToggle({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ ...styles.toggleRow, ...(active ? styles.toggleRowActive : {}) }}>
      <span style={styles.toggleLeft}>
        {icon}
        <span style={styles.rowLabel}>{label}</span>
      </span>
      <span style={{ ...styles.checkCircle, ...(active ? styles.checkCircleActive : {}) }}>
        {active && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
      </span>
    </button>
  );
}

function RecipeCard({ label, recipe, favorites, onToggleFavorite }) {
  const [open, setOpen] = useState(false);
  const isFav = favorites.includes(recipe.id);
  return (
    <div style={styles.recipeCard}>
      <button style={styles.recipeHeader} onClick={() => setOpen((o) => !o)}>
        <div style={{ textAlign: "left" }}>
          <span style={styles.mealTag}>{label}</span>
          <h4 style={styles.mealName}>{recipe.name}</h4>
        </div>
        <ChevronDown size={16} color="#8C8272" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .15s", flexShrink: 0 }} />
      </button>

      <div style={styles.recipeMetaRow}>
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(recipe.id); }}
          style={styles.favBtn}
          aria-label="Toggle favorite"
        >
          <Heart size={15} color="#E7B8B8" fill={isFav ? "#E7B8B8" : "none"} strokeWidth={1.6} />
          <span style={styles.favBtnLabel}>{isFav ? "Favorited" : "Favorite"}</span>
        </button>
        <span style={styles.prepBadge}>{recipe.prep === "sunday" ? "Sunday prep" : recipe.prep === "night-before" ? "Night before" : "Quick"}</span>
      </div>

      {open && (
        <div style={styles.recipeBody}>
          <p style={styles.recipePrepNote}>{recipe.prepNote}</p>
          <p style={styles.recipeSubheading}>Ingredients</p>
          <ul style={styles.ingredientList}>
            {recipe.ingredients.map((ing) => (
              <li key={ing.name} style={styles.ingredientItem}>{ing.name}, {ing.qty}</li>
            ))}
          </ul>
          <p style={styles.recipeSubheading}>Steps</p>
          <ol style={styles.stepList}>
            {recipe.steps.map((s, i) => (
              <li key={i} style={styles.stepItem}>{s}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

const globalCss = `
  * { box-sizing: border-box; }
  input[type=number]::-webkit-inner-spin-button { opacity: 0.5; }
  ::selection { background: #E8C87E55; }
`;

const styles = {
  page: { minHeight: "100vh", background: "#FAF5EC", fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif", color: "#4B443B", padding: "26px 16px 44px" },
  wrap: { maxWidth: 460, margin: "0 auto" },
  header: { marginBottom: 16, textAlign: "center" },
  eyebrow: { margin: "0 0 2px", fontSize: 11.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "#B0A791" },
  title: { fontFamily: "Georgia, 'Iowan Old Style', serif", fontSize: 26, fontWeight: 400, letterSpacing: "0.02em", margin: 0, color: "#4B443B" },
  quoteCard: { display: "flex", alignItems: "center", gap: 10, background: "#FFFFFF", border: "1px solid #EAE1D2", borderRadius: 16, padding: "14px 16px", margin: "18px 0" },
  quoteText: { margin: 0, fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: 13.5, lineHeight: 1.5, color: "#6B6255" },
  tabs: { display: "flex", gap: 4, background: "#F1E9DA", borderRadius: 14, padding: 4, marginBottom: 18 },
  tabBtn: { flex: 1, padding: "9px 4px", fontSize: 12.5, fontWeight: 600, fontFamily: "inherit", border: "none", background: "transparent", color: "#A89D89", borderRadius: 10, cursor: "pointer" },
  tabBtnActive: { background: "#FFFFFF", color: "#4B443B", boxShadow: "0 1px 3px rgba(75,68,59,0.08)" },
  section: { display: "flex", flexDirection: "column", gap: 10 },
  toggleRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 14, border: "1px solid #F0E9DB", background: "#FFFFFF", cursor: "pointer", fontFamily: "inherit" },
  toggleRowActive: { background: "#F4F7F1", borderColor: "#D9E3D3" },
  toggleLeft: { display: "flex", alignItems: "center", gap: 10 },
  rowLabel: { fontSize: 14, color: "#4B443B" },
  checkCircle: { width: 21, height: 21, borderRadius: "50%", border: "1.5px solid #E0D8C6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  checkCircleActive: { background: "#8FA482", borderColor: "#8FA482" },
  stepsRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 14, border: "1px solid #F0E9DB", background: "#FFFFFF" },
  stepsInput: { width: 84, padding: "8px 10px", fontSize: 14, border: "1px solid #EAE1D2", borderRadius: 10, textAlign: "right", background: "#FAF5EC", color: "#4B443B" },
  hint: { fontSize: 12, color: "#B0A791", marginTop: 2, lineHeight: 1.55, textAlign: "center" },
  streakCard: { display: "flex", alignItems: "center", background: "#FFFBF0", border: "1px solid #F1E4BE", borderRadius: 16, padding: "14px 16px" },
  streakLeft: { display: "flex", alignItems: "center", gap: 12 },
  streakCount: { margin: 0, fontSize: 18, fontFamily: "Georgia, serif", fontWeight: 600, color: "#4B443B" },
  streakSub: { margin: "2px 0 0", fontSize: 11.5, color: "#A08F5C" },
  earnedBanner: { display: "flex", alignItems: "center", gap: 8, background: "#F4F7F1", border: "1px solid #D9E3D3", borderRadius: 12, padding: "9px 12px", fontSize: 12, color: "#4B443B" },
  earnedClose: { marginLeft: "auto", border: "none", background: "transparent", color: "#8C8272", cursor: "pointer", fontSize: 12, padding: 2 },
  badgeRow: { display: "flex", gap: 6, justifyContent: "space-between" },
  badge: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "8px 4px", borderRadius: 12, background: "#FFFFFF", border: "1px solid #F0E9DB" },
  badgeEarned: { background: "#F4F7F1", borderColor: "#D9E3D3" },
  badgeLabel: { fontSize: 10.5, fontWeight: 700 },
  weekNav: { display: "flex", alignItems: "center", justifyContent: "center", gap: 14, marginBottom: 2 },
  weekNavBtn: { border: "none", background: "#F1E9DA", borderRadius: 8, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  weekNavLabel: { fontSize: 12.5, fontWeight: 600, color: "#6B6255", display: "flex", alignItems: "center" },
  recipeCard: { border: "1px solid #F0E9DB", background: "#FFFFFF", borderRadius: 16, padding: "12px 14px" },
  recipeHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", width: "100%", border: "none", background: "transparent", padding: 0, cursor: "pointer", fontFamily: "inherit", gap: 8 },
  mealTag: { fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#E7B8B8", fontWeight: 700 },
  mealName: { margin: "3px 0 0", fontSize: 15, fontFamily: "Georgia, serif", fontWeight: 600, color: "#4B443B" },
  recipeMetaRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 },
  favBtn: { display: "flex", alignItems: "center", gap: 5, border: "none", background: "transparent", padding: 0, cursor: "pointer" },
  favBtnLabel: { fontSize: 11.5, color: "#948A78" },
  prepBadge: { fontSize: 10.5, color: "#8FA482", background: "#F4F7F1", padding: "3px 9px", borderRadius: 20, fontWeight: 600 },
  recipeBody: { marginTop: 12, paddingTop: 12, borderTop: "1px dashed #EFE7D8" },
  recipePrepNote: { fontSize: 12, color: "#8FA482", fontStyle: "italic", margin: "0 0 10px", lineHeight: 1.5 },
  recipeSubheading: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#B0A791", fontWeight: 700, margin: "0 0 5px" },
  ingredientList: { margin: "0 0 10px", paddingLeft: 16, display: "flex", flexDirection: "column", gap: 3 },
  ingredientItem: { fontSize: 12.5, color: "#5C5548", lineHeight: 1.5 },
  stepList: { margin: 0, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 5 },
  stepItem: { fontSize: 12.5, color: "#5C5548", lineHeight: 1.55 },
  upcomingBox: { marginTop: 4, padding: 14, borderRadius: 16, background: "#F4F7F1", border: "1px solid #E1EADB" },
  upcomingHeading: { fontSize: 12, fontFamily: "Georgia, serif", color: "#4B443B", margin: "0 0 8px" },
  upcomingRow: { display: "flex", flexDirection: "column", gap: 1, width: "100%", textAlign: "left", border: "none", background: "transparent", padding: "6px 0", cursor: "pointer", borderBottom: "1px dashed #E1EADB" },
  upcomingWeekLabel: { fontSize: 11.5, fontWeight: 700, color: "#8FA482" },
  upcomingNames: { fontSize: 11.5, color: "#5C5548", lineHeight: 1.4 },
  favBox: { padding: 14, borderRadius: 16, background: "#FBF3F2", border: "1px solid #F1DEDB" },
  favList: { fontSize: 12, color: "#5C5548", lineHeight: 1.6, margin: 0 },
  budgetCard: { display: "flex", alignItems: "center", gap: 12, background: "#F4F7F1", border: "1px solid #E1EADB", borderRadius: 16, padding: "14px 16px" },
  budgetTotal: { margin: 0, fontSize: 20, fontFamily: "Georgia, serif", color: "#4B443B", fontWeight: 600 },
  budgetSub: { margin: "2px 0 0", fontSize: 11.5, color: "#8FA482" },
  shopGroup: { border: "1px solid #F0E9DB", background: "#FFFFFF", borderRadius: 14, padding: "12px 14px" },
  shopGroupLabel: { fontSize: 11.5, fontWeight: 700, color: "#8FA482", margin: "0 0 8px", letterSpacing: "0.02em" },
  shopEmpty: { fontSize: 12, color: "#B0A791", fontStyle: "italic", margin: 0 },
  shopList: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 },
  shopItem: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5, color: "#4B443B" },
  shopPrice: { color: "#8C8272", fontVariantNumeric: "tabular-nums" },
  staplesToggle: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "10px 14px", border: "1px solid #F0E9DB", borderRadius: 12, background: "#FFFFFF", cursor: "pointer", fontSize: 12.5, color: "#6B6255", fontFamily: "inherit" },
  staplesList: { fontSize: 12, color: "#8C8272", lineHeight: 1.6, padding: "0 4px" },
  weighSettingRow: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  select: { padding: "7px 10px", fontSize: 13, border: "1px solid #EAE1D2", borderRadius: 10, background: "#FFFFFF", color: "#4B443B", fontFamily: "inherit" },
  weighInBox: { display: "flex", alignItems: "center", gap: 8, padding: "11px 14px", border: "1px solid #F0E9DB", borderRadius: 14, background: "#FFFFFF" },
  weightInput: { flex: 1, padding: "8px 10px", fontSize: 14, border: "1px solid #EAE1D2", borderRadius: 10, background: "#FAF5EC", color: "#4B443B" },
  logBtn: { padding: "9px 18px", fontSize: 13, fontWeight: 600, border: "none", borderRadius: 10, background: "#8FA482", color: "#FFFFFF", cursor: "pointer" },
  chartBox: { marginTop: 4 },
  legendBox: { marginTop: 2, display: "flex", flexDirection: "column", gap: 6 },
  legendRow: { display: "flex", alignItems: "center", gap: 8 },
  legendSwatch: { width: 11, height: 11, borderRadius: 3, flexShrink: 0 },
  legendText: { fontSize: 11.5, color: "#5C5548" },
  legendNote: { fontSize: 11, color: "#B0A791", marginTop: 2, lineHeight: 1.5, textAlign: "center" },
};

export default App;
