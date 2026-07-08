export interface Item {
  Id: string;
  Name: string;
  Link: string;
  IsMarked: boolean;
}

export interface Pack {
  Id: string;
  Name: string;
  Link: string;
  Path: string;
  ItemsPath: string;
  RuleId: string;
  Items: Item[];
}

export interface Rule {
  Id: string;
  Name: string;
  ItemRegexp: string;
  PackRegexp: string;
}

export interface AppData {
  Packs: Pack[];
  Rules: Rule[];
}
