# plant-catalog-web

## Purpose
The web page that shows the plant catalogue.

## Requirements

### Requirement: Show the catalogue
The web SHALL show every plant of the API as a card with its name, species, light, watering and price.

#### Scenario: Catalogue loaded
- **WHEN** the API answers with the plants
- **THEN** the page shows one card per plant and how many there are

### Requirement: Tell when it cannot load
The web SHALL show a message when the API does not answer.

#### Scenario: API down
- **WHEN** the API does not answer
- **THEN** the page says the catalogue could not be loaded
