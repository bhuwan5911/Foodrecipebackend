const express = require('express');
const router = express.Router();
const Recipe = require('../models/recipe');
const auth = require('../middleware/authMiddleware');

// Get all recipes
router.get('/', async (req,res)=>
    {
    const recipes = await Recipe.find().populate('user','name');
    res.json(recipes);
});

// Add new recipe
router.post('/', auth, async(req,res)=>
    {
    const {title, ingredients, instructions} = req.body;
    const newRecipe = new Recipe(
        {
            user:req.user.id, 
             title, 
             ingredients, 
             instructions
    }
    );
    await newRecipe.save();
    res.json(newRecipe);
});

// Update recipe
router.put('/:id', auth, async(req,res)=>
    {
    const {title, ingredients, instructions} = req.body;
    const recipe = await Recipe.findById(req.params.id);
    if(!recipe) 
    return res.status(404).json(
{
    msg:'Recipe not found'
}
);
    if(recipe.user.toString() !== req.user.id) 
        return res.status(401).json(
    {
    msg:'Not authorized'
});
    recipe.title = title; recipe.ingredients = ingredients; recipe.instructions = instructions;
    await recipe.save();
    res.json(recipe);
});

// Delete recipe
router.delete('/:id', auth, async(req,res)=>
    {
    const recipe = await Recipe.findById(req.params.id);
    if(!recipe) return res.status(404).json(
        {
            msg:'Recipe not found'
        }
    );
    if(recipe.user.toString() !== req.user.id) 
    return res.status(401).json(

        {msg:'Not authorized'}
    );
    await recipe.remove();
    res.json({msg:'Recipe removed'});
});

module.exports = router;
