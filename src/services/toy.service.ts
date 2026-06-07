import axios from "axios";
import { Toy } from "../models/toy.model";
import { AgeGroupModel } from "../models/age-group.model";
import { TypeModel } from "../models/type.model";

const client = axios.create({
    baseURL: 'https://toy.pequla.com/api',
    headers: {
        'Accept': 'application/json',
        'X-Name': 'ICR/2025'
    }
});

export class ToyService {

    static async getToys() {
        return client.get<Toy[]>('/toy');
    }

    static async getToyById(id: number) {
        return client.get<Toy>(`/toy/${id}`);
    }

    static async getToyByPermalink(permalink: string) {
        return client.get<Toy>(
            `/toy/permalink/${permalink}`
        );
    }

    static async getAgeGroups() {
        return client.get<AgeGroupModel[]>('/age-group');
    }

    static async getTypes() {
        return client.get<TypeModel[]>('/type');
    }
}