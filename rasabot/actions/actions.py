import requests
import random
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
from typing import Any, Text, Dict, List

class ActionToyList(Action):
    def name(self) -> Text:
        return "action_toy_list"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:

        try:
            response = requests.get("https://toy.pequla.com/api/toy")
            response.raise_for_status()
            toys = response.json()

            # Vrati JSON u formatu koji Angular očekuje (cela lista)
            dispatcher.utter_message(json_message={
                "attachment": {
                    "type": "toy_list",
                    "data": [
                        {
                            "name": toy.get("name"),
                            "description": toy.get("description"),
                            "price": toy.get("price"),
                            "imageUrl": toy.get("imageUrl")
                        } for toy in toys
                    ]
                },
                "text": "Here are some toys:"
            })
        except Exception as e:
            dispatcher.utter_message(text=f"Nisam uspeo da dohvatim listu igračaka. Greška: {str(e)}")

        return []


class ActionRandomToy(Action):
    def name(self) -> Text:
        return "action_random_toy"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:

        try:
            response = requests.get("https://toy.pequla.com/api/toy")
            response.raise_for_status()
            toys = response.json()

            if not toys:
                dispatcher.utter_message(text="Nema dostupnih igračaka.")
                return []

            toy = random.choice(toys)

            # Vrati samo jednu random igračku (samo naziv)
            dispatcher.utter_message(json_message={
                "attachment": {
                    "type": "toy_list",
                    "data": [
                        {
                            "name": toy.get("name")
                        }
                    ]
                },
                "text": f"Random igračka: {toy.get('name')}"
            })
        except Exception as e:
            dispatcher.utter_message(text=f"Nisam uspeo da dohvatim random igračku. Greška: {str(e)}")

        return []

class ActionToySearch(Action):
    def name(self) -> Text:
        return "action_toy_search"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:

        try:
            user_message = tracker.latest_message.get("text", "").lower()

            response = requests.get("https://toy.pequla.com/api/toy")
            response.raise_for_status()
            toys = response.json()

            found = None
            for toy in toys:
                if toy.get("name", "").lower() in user_message:
                    found = toy
                    break

            if found:
                dispatcher.utter_message(json_message={
                    "attachment": {
                        "type": "toy_list",
                        "data": [
                            {
                                "name": found.get("name"),
                                "description": found.get("description"),
                                "price": found.get("price"),
                                "imageUrl": found.get("imageUrl")
                            }
                        ]
                    },
                    "text": f"{found.get('name')}: {found.get('description')} ({found.get('price')} RSD)"
                })
            else:
                dispatcher.utter_message(text="Nisam pronašao tu igračku.")
        except Exception as e:
            dispatcher.utter_message(text=f"Greška pri pretrazi igračke: {str(e)}")

        return []

class ActionOrderToy(Action):
    def name(self) -> Text:
        return "action_order_toy"

    def run(self, dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:

        try:
            user_message = tracker.latest_message.get("text", "").lower()

            response = requests.get("https://toy.pequla.com/api/toy")
            response.raise_for_status()
            toys = response.json()

            found = None
            for toy in toys:
                if toy.get("name", "").lower() in user_message:
                    found = toy
                    break

            if found:
                dispatcher.utter_message(json_message={
                    "attachment": {
                        "type": "create_order",
                        "data": [
                            f"Porudžbina: {found.get('name')}",
                            f"Cena: {found.get('price')} RSD"
                        ]
                    },
                    "text": f"Dodao sam {found.get('name')} u tvoju korpu."
                })
            else:
                dispatcher.utter_message(text="Nisam pronašao tu igračku za porudžbinu.")
        except Exception as e:
            dispatcher.utter_message(text=f"Greška pri kreiranju porudžbine: {str(e)}")

        return []

