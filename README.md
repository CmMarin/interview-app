# Interview App

Single-page Angular 20 application that visualises "things" grouped by areas. The project was built to satisfy a technical exercise that required dual implementations (subscribe vs. async pipe), clean component boundaries, and a full linting toolchain.

## ✅ Requirement coverage

### REST-backed data service
The `ExampleService` loads the two JSON endpoints via HTTP `GET`, exposing exactly the requested API.

```typescript
// src/app/core/services/example.service.ts
@Injectable({ providedIn: 'root' })
export class ExampleService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = 'http://localhost:3000';

	getThings(): Observable<Thing[]> {
		return this.http.get<Thing[]>(`${this.apiUrl}/things`);
	}

	getAreas(): Observable<Area[]> {
		return this.http.get<Area[]>(`${this.apiUrl}/areas`);
	}
}
```

### Componentised architecture with OnPush change detection
Each UI piece is encapsulated: the root shell, data-loading features, and the shared `ZonesBoardComponent` renderer. All components opt into `ChangeDetectionStrategy.OnPush`, e.g.

```typescript
// src/app/features/subscribe/subscribe.component.ts
@Component({
	selector: 'app-subscribe-shell',
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './subscribe.component.html',
	styleUrls: ['./subscribe.component.scss'],
})
export class SubscribeComponent implements OnInit { /* … */ }
```

```typescript
// src/app/shared/components/zones-board/zones-board.component.ts
@Component({
	selector: 'app-zones-board',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	/* … */
})
export class ZonesBoardComponent { /* … */ }
```

### Dual feature modules showcasing subscribe vs. async
Two lazy-loaded modules demonstrate the different data-consumption styles.

```typescript
// src/app/features/subscribe/subscribe.module.ts
const routes: Routes = [{ path: '', component: SubscribeComponent }];

@NgModule({
	declarations: [SubscribeComponent],
	imports: [CommonModule, RouterModule.forChild(routes), ZonesBoardComponent],
})
export class SubscribeModule {}
```

```typescript
// src/app/features/async/async.component.ts
protected readonly vm$: Observable<AsyncViewModel> = this.reload$.pipe(
	startWith(void 0),
	switchMap(() => this.isBrowser
		? forkJoin({ things: this.exampleService.getThings(), areas: this.exampleService.getAreas() })
				.pipe(map(/* … */))
		: of(this.initialState)),
);
```

`SubscribeComponent` performs an explicit `forkJoin(...).subscribe(...)`, while `AsyncComponent` exposes an observable view-model consumed via the `async` pipe. Navigation between the two lives in the root `App` component’s template.

### Linting, formatting, and style checks
All tooling is configured and available through npm scripts:

```jsonc
// package.json
"scripts": {
	"lint": "ng lint",
	"lint:styles": "stylelint \"src/**/*.{scss,css}\"",
	"format": "prettier --write \"src/**/*.{ts,js,cts,mts,tsx,js,jsx,html,css,scss,json,md}\""
}
```

- **ESLint:** see `eslint.config.js` for Angular + TypeScript rules (processor handles inline templates).
- **Prettier:** project-wide formatting rules embedded in `package.json`.
- **Stylelint:** SCSS rules configured in `stylelint.config.cjs`.

Run them individually:

```powershell
npm run lint
npm run lint:styles
npm run format:check
```

### Git deliverables
Commit history is available on the repository page.

https://github.com/CmMarin/interview-app/commits/master/

## 🚀 Run the project locally

```powershell
# install dependencies
npm install

# start the mock REST API (serves /things and /areas)
npm --prefix Q:\Task\interview-app run mock:server

# in a separate terminal, launch the Angular dev server
npm start
```

Visit <http://localhost:4200> and use the header navigation to switch between the Subscribe and Async implementations.

## 🔍 Verifying the implementation

Use these scripts to check code quality before sharing changes:

- `npm run lint` – Angular + TypeScript linting
- `npm run lint:styles` – SCSS linting via stylelint
- `npm run format:check` – Prettier formatting check

## 📦 Production build

```powershell
npm run build
```

The optimized bundle is produced in `dist/interview-app/`. Combine with `npm run serve:ssr:interview-app` if you want to host the server-rendered build locally.

---
