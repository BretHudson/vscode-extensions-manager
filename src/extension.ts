import * as vscode from 'vscode';

class ExtProvider implements vscode.TreeDataProvider<ExtItem> {
	constructor(
		public extensions: { id: string; name: string; checked: boolean }[],
	) {}

	getTreeItem(element: ExtItem): vscode.TreeItem {
		const item = new vscode.TreeItem(element.name);
		// Enable checkbox
		item.checkboxState = element.checked
			? vscode.TreeItemCheckboxState.Checked
			: vscode.TreeItemCheckboxState.Unchecked;
		return item;
	}

	getChildren(): ExtItem[] {
		return this.extensions.map((e) => new ExtItem(e.id, e.name, e.checked));
	}
}

class ExtItem {
	constructor(
		public readonly id: string,
		public readonly name: string,
		public checked: boolean,
	) {}
}

function checkIfInstalled(id: string): boolean {
	const extension = vscode.extensions.getExtension(id);
	if (extension) {
	}
	return extension !== undefined;
}

function createItem(id: string, name: string) {
	const installed = checkIfInstalled(id);
	return { id, name, checked: installed };
}

// TODO(bret): Pre-populate checkmarks
// TODO(bret): .vscode/extensions.json
// TODO(bret): add more extensions
// TODO(bret): have a global section, with the option to DISABLE that extension for the workspace

export function activate(context: vscode.ExtensionContext) {
	const provider = new ExtProvider([
		createItem('esbenp.prettier-vscode', 'Prettier'),
		createItem('dbaeumer.vscode-eslint', 'ESLint'),
	]);

	const treeView = vscode.window.createTreeView('ext-manager-view', {
		treeDataProvider: provider,
	});

	treeView.onDidChangeCheckboxState(async (e) => {
		for (const [item, state] of e.items) {
			const extId = item.id;

			if (state === vscode.TreeItemCheckboxState.Checked) {
				await vscode.commands.executeCommand(
					'workbench.extensions.installExtension',
					extId,
					{ context: 'workspace' },
				);
			} else {
				await vscode.commands.executeCommand(
					'workbench.extensions.uninstallExtension',
					extId,
					{ context: 'workspace' },
				);
			}
		}
	});
}

export function deactivate() {}
