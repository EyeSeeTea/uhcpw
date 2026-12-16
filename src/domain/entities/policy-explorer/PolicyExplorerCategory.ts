export type PolicyExplorerCategory = PolicyExplorerSelectableCategory | PolicyExplorerGroupCategory;

export type PolicyExplorerSelectableCategory = {
    type: "selectable";
    id: string;
    name: string;
    /** Short name to use next to the name of its group, when the name already includes the one of the group */
    nameInGroup?: string;
    subcategories: PolicyExplorerSubcategory[];
    description: string;
};

export type PolicyExplorerGroupCategory = {
    type: "group";
    id: string;
    name: string;
    categories: PolicyExplorerSelectableCategory[];
    description?: string;
};

export type PolicyExplorerSubcategory = {
    id: string;
    name: string;
};
