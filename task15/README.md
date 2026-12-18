# Todo Angular (Лабораторная работа №15, часть 1)

Мини-проект Todo-list на Angular с использованием `@Component`, `[(ngModel)]`, `*ngFor`, `*ngIf` и сервиса `TodoService` с Dependency Injection.

## Сравнение с React

В этом проекте состояние задач и операции добавления/переключения/удаления вынесены в `TodoService` через Dependency Injection, тогда как в React я чаще держала бы их в `useState` и передавала обработчики вниз через `props`. Двустороннее связывание `[(ngModel)]` сокращает шаблонный код формы по сравнению с ручным `value` + `onChange`. Привычнее показалась сама идея компонентов и шаблонов, а непривычнее — более жёсткая архитектура Angular с явным подключением модулей и директив (`FormsModule`, `CommonModule`).

## Запуск в VS Code

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
npm.cmd install
npm.cmd run start
```
